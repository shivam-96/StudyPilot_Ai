from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database.mongodb import get_database
from services.schedule_service import schedule_service
from datetime import datetime
from bson import ObjectId

router = APIRouter(prefix="/api/schedule", tags=["schedule"])


class ScheduleRequest(BaseModel):
    document_id: str
    exam_date: str
    difficulty: str  # easy, medium, hard


@router.post("/generate")
async def generate_schedule(request: ScheduleRequest):
    """Generate study schedule"""
    try:
        db = get_database()
        
        # Validate difficulty
        if request.difficulty.lower() not in ["easy", "medium", "hard"]:
            raise HTTPException(
                status_code=400,
                detail="Difficulty must be 'easy', 'medium', or 'hard'"
            )
        
        # Check if document exists and is ready
        document = await db.documents.find_one({"_id": ObjectId(request.document_id)})
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        if document["status"] != "ready":
            raise HTTPException(
                status_code=400,
                detail=f"Document is not ready. Current status: {document['status']}"
            )
        
        # Generate schedule
        schedule_data = await schedule_service.generate_schedule(
            request.document_id,
            request.exam_date,
            request.difficulty.lower(),
            document["filename"]
        )
        
        # Save schedule to database
        schedule_record = {
            "document_id": request.document_id,
            "exam_date": request.exam_date,
            "difficulty": request.difficulty.lower(),
            "schedule_data": schedule_data,
            "created_date": datetime.utcnow()
        }
        
        result = await db.study_schedules.insert_one(schedule_record)
        
        return {
            "schedule_id": str(result.inserted_id),
            "document_id": request.document_id,
            "filename": document["filename"],
            "exam_date": request.exam_date,
            "difficulty": request.difficulty.lower(),
            "schedule": schedule_data
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating schedule: {str(e)}")


@router.get("/{document_id}")
async def get_schedules(document_id: str):
    """Get all schedules for a document"""
    try:
        db = get_database()
        
        # Check if document exists
        document = await db.documents.find_one({"_id": ObjectId(document_id)})
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        # Get schedules
        schedules = await db.study_schedules.find(
            {"document_id": document_id}
        ).sort("created_date", -1).to_list(100)
        
        # Convert to JSON-serializable format
        for schedule in schedules:
            schedule["_id"] = str(schedule["_id"])
            schedule["created_date"] = schedule["created_date"].isoformat()
        
        return {
            "document_id": document_id,
            "schedules": schedules
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching schedules: {str(e)}")
