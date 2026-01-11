from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.mongodb import connect_to_mongo, close_mongo_connection
from routes import documents, chat, summary, schedule, mcq, audio
import os

# Create FastAPI app
app = FastAPI(
    title="StudyPilot API",
    description="AI-powered study assistant backend",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Startup event
@app.on_event("startup")
async def startup_event():
    """Initialize connections on startup"""
    await connect_to_mongo()
    print("🚀 StudyPilot API is ready!")


# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    """Close connections on shutdown"""
    await close_mongo_connection()


# Health check endpoint
@app.get("/")
async def root():
    return {
        "message": "StudyPilot API",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}


# Include routers
from routes import document_name
app.include_router(documents.router)
app.include_router(document_name.router)
app.include_router(chat.router)
app.include_router(summary.router)
app.include_router(schedule.router)
app.include_router(mcq.router)
app.include_router(audio.router)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
