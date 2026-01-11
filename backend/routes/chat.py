from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database.mongodb import get_database
from services.rag_service import rag_service
from datetime import datetime
from bson import ObjectId

router = APIRouter(prefix="/api/chat", tags=["chat"])


class ChatRequest(BaseModel):
    document_id: str
    message: str


class ChatHistoryResponse(BaseModel):
    document_id: str
    messages: list


@router.post("")
async def chat(request: ChatRequest):
    """Send a message and get AI response"""
    try:
        db = get_database()
        
        # Check if document exists and is ready
        document = await db.documents.find_one({"_id": ObjectId(request.document_id)})
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        if document["status"] != "ready":
            raise HTTPException(
                status_code=400, 
                detail=f"Document is not ready. Current status: {document['status']}"
            )
        
        # Save user message
        user_message = {
            "document_id": request.document_id,
            "role": "user",
            "content": request.message,
            "timestamp": datetime.utcnow()
        }
        await db.chat_messages.insert_one(user_message)
        
        # Get AI response using RAG
        ai_response_data = await rag_service.chat(request.document_id, request.message)
        
        # Save AI message
        ai_message = {
            "document_id": request.document_id,
            "role": "assistant",
            "content": ai_response_data["response"],
            "timestamp": datetime.utcnow()
        }
        await db.chat_messages.insert_one(ai_message)
        
        return {
            "response": ai_response_data["response"],
            "sources": ai_response_data.get("sources", [])
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing chat: {str(e)}")


@router.get("/history/{document_id}")
async def get_chat_history(document_id: str):
    """Get chat history for a document"""
    try:
        db = get_database()
        
        # Check if document exists
        document = await db.documents.find_one({"_id": ObjectId(document_id)})
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        # Get chat messages
        messages = await db.chat_messages.find(
            {"document_id": document_id}
        ).sort("timestamp", 1).to_list(1000)
        
        # Convert to JSON-serializable format
        for msg in messages:
            msg["_id"] = str(msg["_id"])
            msg["timestamp"] = msg["timestamp"].isoformat()
        
        return {
            "document_id": document_id,
            "messages": messages
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching chat history: {str(e)}")
