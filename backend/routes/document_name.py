from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database.mongodb import get_database
from bson import ObjectId

router = APIRouter(prefix="/api/documents", tags=["documents"])


class UpdateDocumentNameRequest(BaseModel):
    custom_name: str


@router.patch("/{document_id}/name")
async def update_document_name(document_id: str, request: UpdateDocumentNameRequest):
    """Update the custom name of a document"""
    try:
        db = get_database()
        
        # Update document
        result = await db.documents.update_one(
            {"_id": ObjectId(document_id)},
            {"$set": {"custom_name": request.custom_name}}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Document not found")
        
        return {"message": "Document name updated successfully", "custom_name": request.custom_name}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating document name: {str(e)}")
