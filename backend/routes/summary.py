from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database.mongodb import get_database
from services.summary_service import summary_service
from bson import ObjectId

router = APIRouter(prefix="/api/summary", tags=["summary"])


class SummaryRequest(BaseModel):
    document_id: str
    easy_language: bool = False


@router.post("/generate")
async def generate_summary(request: SummaryRequest):
    """Generate document summary"""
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
        
        # Generate summary
        summary_data = await summary_service.generate_summary(
            request.document_id,
            request.easy_language
        )
        
        return {
            "document_id": request.document_id,
            "filename": document["filename"],
            **summary_data
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating summary: {str(e)}")


@router.get("/{document_id}")
async def get_summary(document_id: str, easy_language: bool = False):
    """Get or generate summary for a document"""
    try:
        # For now, we generate on-demand. In Phase 2, we could cache summaries
        request = SummaryRequest(document_id=document_id, easy_language=easy_language)
        return await generate_summary(request)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching summary: {str(e)}")
