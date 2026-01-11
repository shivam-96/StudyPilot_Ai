from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
from database.mongodb import get_database
from services.document_processor import document_processor
from database.chromadb_client import delete_document_chunks
from config import get_settings
from bson import ObjectId
from datetime import datetime
import os
import shutil

settings = get_settings()
router = APIRouter(prefix="/api/documents", tags=["documents"])

# Ensure upload folder exists
os.makedirs(settings.upload_folder, exist_ok=True)


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = None
):
    """Upload and process a document"""
    
    # Validate file type
    file_ext = file.filename.split(".")[-1].lower()
    if file_ext not in ["pdf", "docx"]:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported")
    
    try:
        # Generate unique filename
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        safe_filename = f"{timestamp}_{file.filename}"
        file_path = os.path.join(settings.upload_folder, safe_filename)
        
        # Save file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Create document record in MongoDB
        db = get_database()
        document = {
            "filename": file.filename,
            "custom_name": None,  # Will be updated when user provides custom name
            "file_path": file_path,
            "file_type": file_ext,
            "status": "uploading",
            "upload_date": datetime.utcnow(),
            "chunk_count": 0
        }
        
        result = await db.documents.insert_one(document)
        document_id = str(result.inserted_id)
        
        # Process document in background
        background_tasks.add_task(
            document_processor.process_document,
            document_id,
            file_path,
            file.filename,
            file_ext
        )
        
        return JSONResponse(
            status_code=201,
            content={
                "message": "Document uploaded successfully",
                "document_id": document_id,
                "filename": file.filename,
                "status": "processing"
            }
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error uploading document: {str(e)}")


@router.get("")
async def get_documents():
    """Get all documents"""
    try:
        db = get_database()
        documents = await db.documents.find().sort("upload_date", -1).to_list(100)
        
        # Convert ObjectId to string
        for doc in documents:
            doc["_id"] = str(doc["_id"])
            doc["upload_date"] = doc["upload_date"].isoformat()
            if doc.get("processed_date"):
                doc["processed_date"] = doc["processed_date"].isoformat()
        
        return {"documents": documents}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching documents: {str(e)}")


@router.get("/{document_id}")
async def get_document(document_id: str):
    """Get a specific document"""
    try:
        db = get_database()
        document = await db.documents.find_one({"_id": ObjectId(document_id)})
        
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        document["_id"] = str(document["_id"])
        document["upload_date"] = document["upload_date"].isoformat()
        if document.get("processed_date"):
            document["processed_date"] = document["processed_date"].isoformat()
        
        return document
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching document: {str(e)}")


@router.get("/{document_id}/status")
async def get_document_status(document_id: str):
    """Get document processing status"""
    try:
        db = get_database()
        document = await db.documents.find_one(
            {"_id": ObjectId(document_id)},
            {"status": 1, "error_message": 1, "chunk_count": 1}
        )
        
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        return {
            "document_id": document_id,
            "status": document["status"],
            "error_message": document.get("error_message"),
            "chunk_count": document.get("chunk_count", 0)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching status: {str(e)}")


@router.delete("/{document_id}")
async def delete_document(document_id: str):
    """Delete a document and all associated data"""
    try:
        db = get_database()
        
        # Get document
        document = await db.documents.find_one({"_id": ObjectId(document_id)})
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        # Delete file
        if os.path.exists(document["file_path"]):
            os.remove(document["file_path"])
        
        # Delete from ChromaDB
        delete_document_chunks("documents", document_id)
        
        # Delete chat history
        await db.chat_messages.delete_many({"document_id": document_id})
        
        # Delete schedules
        await db.study_schedules.delete_many({"document_id": document_id})
        
        # Delete document record
        await db.documents.delete_one({"_id": ObjectId(document_id)})
        
        return {"message": "Document deleted successfully"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting document: {str(e)}")
