"""
MCQ (Multiple Choice Questions) API Routes
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from services.mcq_service import generate_mcqs_for_document
from database.mongodb import get_database
from bson import ObjectId

router = APIRouter(prefix="/api/mcq", tags=["mcq"])


class MCQGenerateRequest(BaseModel):
    document_id: str
    num_questions: int = 10
    difficulty: str = "medium"  # easy, medium, hard


class AnswerSubmission(BaseModel):
    question_index: int
    selected_answer: int


class QuizSubmitRequest(BaseModel):
    document_id: str
    answers: List[AnswerSubmission]


@router.post("/generate")
async def generate_mcqs(request: MCQGenerateRequest):
    """Generate MCQs for a document"""
    try:
        # Validate difficulty
        if request.difficulty not in ["easy", "medium", "hard"]:
            raise HTTPException(status_code=400, detail="Difficulty must be easy, medium, or hard")
        
        # Validate num_questions
        if request.num_questions < 1 or request.num_questions > 50:
            raise HTTPException(status_code=400, detail="Number of questions must be between 1 and 50")
        
        # Generate MCQs
        mcq_data = await generate_mcqs_for_document(
            document_id=request.document_id,
            num_questions=request.num_questions,
            difficulty=request.difficulty
        )
        
        # Store in MongoDB
        db = get_database()
        mcq_collection = db.get_collection("mcqs")
        
        # Check if MCQs already exist for this document with this difficulty
        existing = await mcq_collection.find_one({
            "document_id": request.document_id,
            "difficulty": request.difficulty
        })
        
        if existing:
            # Update existing
            await mcq_collection.update_one(
                {"_id": existing["_id"]},
                {
                    "$set": {
                        "questions": mcq_data["questions"],
                        "total_questions": mcq_data["total_questions"],
                        "generated_at": datetime.utcnow()
                    }
                }
            )
            mcq_id = str(existing["_id"])
        else:
            # Insert new
            result = await mcq_collection.insert_one({
                "document_id": request.document_id,
                "difficulty": request.difficulty,
                "questions": mcq_data["questions"],
                "total_questions": mcq_data["total_questions"],
                "generated_at": datetime.utcnow()
            })
            mcq_id = str(result.inserted_id)
        
        return {
            "mcq_id": mcq_id,
            **mcq_data
        }
        
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate MCQs: {str(e)}")


@router.get("/{document_id}")
async def get_mcqs(document_id: str, difficulty: Optional[str] = "medium"):
    """Get generated MCQs for a document"""
    try:
        db = get_database()
        mcq_collection = db.get_collection("mcqs")
        
        mcq_data = await mcq_collection.find_one({
            "document_id": document_id,
            "difficulty": difficulty
        })
        
        if not mcq_data:
            raise HTTPException(
                status_code=404,
                detail=f"No MCQs found for document {document_id} with difficulty {difficulty}"
            )
        
        # Don't send correct answers to frontend (for quiz mode)
        questions_without_answers = [
            {
                "question": q["question"],
                "options": q["options"],
                "difficulty": q["difficulty"]
            }
            for q in mcq_data["questions"]
        ]
        
        return {
            "mcq_id": str(mcq_data["_id"]),
            "document_id": mcq_data["document_id"],
            "difficulty": mcq_data["difficulty"],
            "questions": questions_without_answers,
            "total_questions": mcq_data["total_questions"]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/submit")
async def submit_quiz(submission: QuizSubmitRequest):
    """Submit quiz answers and get results"""
    try:
        db = get_database()
        mcq_collection = db.get_collection("mcqs")
        attempts_collection = db.get_collection("quiz_attempts")
        
        # Get the MCQ data with answers
        mcq_data = await mcq_collection.find_one({
            "document_id": submission.document_id
        })
        
        if not mcq_data:
            raise HTTPException(status_code=404, detail="MCQs not found")
        
        # Grade the answers
        results = []
        correct_count = 0
        
        for answer in submission.answers:
            question = mcq_data["questions"][answer.question_index]
            is_correct = answer.selected_answer == question["correct_answer"]
            
            if is_correct:
                correct_count += 1
            
            results.append({
                "question_index": answer.question_index,
                "question": question["question"],
                "selected_answer": answer.selected_answer,
                "correct_answer": question["correct_answer"],
                "is_correct": is_correct,
                "explanation": question["explanation"]
            })
        
        total_questions = len(submission.answers)
        score_percentage = (correct_count / total_questions * 100) if total_questions > 0 else 0
        
        # Store attempt in database
        attempt_data = {
            "document_id": submission.document_id,
            "mcq_id": str(mcq_data["_id"]),
            "total_questions": total_questions,
            "correct_answers": correct_count,
            "score_percentage": score_percentage,
            "submitted_at": datetime.utcnow(),
            "results": results
        }
        
        result = await attempts_collection.insert_one(attempt_data)
        
        return {
            "attempt_id": str(result.inserted_id),
            "total_questions": total_questions,
            "correct_answers": correct_count,
            "score_percentage": round(score_percentage, 2),
            "results": results
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/attempts/{document_id}")
async def get_quiz_attempts(document_id: str):
    """Get quiz attempt history for a document"""
    try:
        db = get_database()
        attempts_collection = db.get_collection("quiz_attempts")
        
        attempts = await attempts_collection.find(
            {"document_id": document_id}
        ).sort("submitted_at", -1).to_list(length=10)
        
        # Format for response
        formatted_attempts = [
            {
                "attempt_id": str(attempt["_id"]),
                "total_questions": attempt["total_questions"],
                "correct_answers": attempt["correct_answers"],
                "score_percentage": attempt["score_percentage"],
                "submitted_at": attempt["submitted_at"].isoformat()
            }
            for attempt in attempts
        ]
        
        return {
            "document_id": document_id,
            "attempts": formatted_attempts,
            "total_attempts": len(formatted_attempts)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
