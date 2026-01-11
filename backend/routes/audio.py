"""
Audio/TTS API Routes
"""
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional
from services.tts_service import generate_audio_for_document, tts_service
from services.summary_service import summary_service
from database.mongodb import get_database
from bson import ObjectId

router = APIRouter(prefix="/api/audio", tags=["audio"])


class AudioGenerateRequest(BaseModel):
    document_id: str
    voice: str = "alloy"
    speed: float = 1.0


@router.post("/generate")
async def generate_audio(request: AudioGenerateRequest):
    """Generate TTS audio from document summary"""
    try:
        # Validate voice
        if request.voice not in tts_service.VOICES:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid voice. Must be one of: {', '.join(tts_service.VOICES)}"
            )
        
        # Validate speed
        if not 0.25 <= request.speed <= 4.0:
            raise HTTPException(status_code=400, detail="Speed must be between 0.25 and 4.0")
        
        # Get document
        db = get_database()
        document = await db.documents.find_one({"_id": ObjectId(request.document_id)})
        
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        if document["status"] != "ready":
            raise HTTPException(
                status_code=400,
                detail="Document must be processed before generating audio"
            )
        
        # Get or generate summary
        summary_collection = db.get_collection("summaries")
        summary_doc = await summary_collection.find_one({"document_id": request.document_id})
        
        if not summary_doc:
            # Auto-generate summary if it doesn't exist
            try:
                summary_result = await summary_service.generate_summary(
                    document_id=request.document_id,
                    easy_language=False
                )
                
                # Store in MongoDB
                await summary_collection.insert_one({
                    "document_id": request.document_id,
                    "summary": summary_result["summary"],
                    "created_at": summary_result.get("created_at")
                })
                
                summary_text = summary_result["summary"]
            except Exception as e:
                raise HTTPException(
                    status_code=500,
                    detail=f"Failed to generate summary: {str(e)}"
                )
        else:
            summary_text = summary_doc["summary"]
        
        # Generate audio
        audio_info = await generate_audio_for_document(
            document_id=request.document_id,
            text=summary_text,
            voice=request.voice,
            speed=request.speed
        )
        
        # Store audio metadata in MongoDB
        audio_collection = db.get_collection("audio_files")
        await audio_collection.update_one(
            {
                "document_id": request.document_id,
                "voice": request.voice,
                "speed": request.speed
            },
            {
                "$set": audio_info
            },
            upsert=True
        )
        
        return {
            "success": True,
            "audio": audio_info
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate audio: {str(e)}")


@router.get("/{document_id}")
async def get_audio_info(
    document_id: str,
    voice: str = "alloy",
    speed: float = 1.0
):
    """Get audio file metadata"""
    try:
        db = get_database()
        audio_collection = db.get_collection("audio_files")
        
        audio_doc = await audio_collection.find_one({
            "document_id": document_id,
            "voice": voice,
            "speed": speed
        })
        
        if not audio_doc:
            # Check if file exists on disk
            if tts_service.audio_exists(document_id, voice, speed):
                return {
                    "exists": True,
                    "document_id": document_id,
                    "voice": voice,
                    "speed": speed
                }
            raise HTTPException(status_code=404, detail="Audio not found")
        
        # Remove MongoDB _id from response
        audio_doc.pop("_id", None)
        
        return audio_doc
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stream/{document_id}")
async def stream_audio(
    document_id: str,
    voice: str = "alloy",
    speed: float = 1.0
):
    """Stream audio file"""
    try:
        file_path = tts_service.get_audio_file(document_id, voice, speed)
        
        return FileResponse(
            path=str(file_path),
            media_type="audio/mpeg",
            filename=f"{document_id}_podcast.mp3"
        )
        
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Audio file not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/download/{document_id}")
async def download_audio(
    document_id: str,
    voice: str = "alloy",
    speed: float = 1.0
):
    """Download audio file"""
    try:
        file_path = tts_service.get_audio_file(document_id, voice, speed)
        
        return FileResponse(
            path=str(file_path),
            media_type="audio/mpeg",
            filename=f"{document_id}_podcast.mp3",
            headers={"Content-Disposition": f"attachment; filename={document_id}_podcast.mp3"}
        )
        
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Audio file not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{document_id}")
async def delete_audio(document_id: str):
    """Delete all audio files for a document"""
    try:
        # Delete from filesystem
        deleted_count = tts_service.delete_audio(document_id)
        
        # Delete from MongoDB
        db = get_database()
        audio_collection = db.get_collection("audio_files")
        result = await audio_collection.delete_many({"document_id": document_id})
        
        return {
            "success": True,
            "files_deleted": deleted_count,
            "db_records_deleted": result.deleted_count
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
