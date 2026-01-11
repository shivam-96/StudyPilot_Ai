"""
Text-to-Speech Service
Generates audio from document summaries using OpenAI TTS
"""
import os
from openai import OpenAI
from datetime import datetime
from config import get_settings
from pathlib import Path

settings = get_settings()
client = OpenAI(api_key=settings.openai_api_key)

# Create audio directory if it doesn't exist
AUDIO_DIR = Path("audio")
AUDIO_DIR.mkdir(exist_ok=True)


class TTSService:
    """Service for text-to-speech conversion"""
    
    # Available voices
    VOICES = ["alloy", "echo", "fable", "onyx", "nova", "shimmer"]
    
    def __init__(self):
        self.client = client
    
    async def generate_audio(
        self,
        document_id: str,
        text: str,
        voice: str = "alloy",
        speed: float = 1.0
    ) -> dict:
        """
        Generate audio from text using OpenAI TTS
        
        Args:
            document_id: ID of the document
            text: Text to convert to speech
            voice: Voice to use (alloy, echo, fable, onyx, nova, shimmer)
            speed: Speech speed (0.25 to 4.0)
            
        Returns:
            Dictionary with audio file path and metadata
        """
        # Validate voice
        if voice not in self.VOICES:
            raise ValueError(f"Invalid voice. Must be one of: {', '.join(self.VOICES)}")
        
        # Validate speed
        if not 0.25 <= speed <= 4.0:
            raise ValueError("Speed must be between 0.25 and 4.0")
        
        # Truncate text if too long (OpenAI TTS has 4096 character limit)
        if len(text) > 4096:
            text = text[:4096] + "..."
        
        try:
            # Generate audio
            response = self.client.audio.speech.create(
                model="tts-1",  # Use tts-1-hd for higher quality
                voice=voice,
                input=text,
                speed=speed
            )
            
            # Save audio file
            filename = f"{document_id}_{voice}_{speed}.mp3"
            file_path = AUDIO_DIR / filename
            
            # Write audio to file
            response.stream_to_file(str(file_path))
            
            # Get file size
            file_size = file_path.stat().st_size
            
            return {
                "document_id": document_id,
                "filename": filename,
                "file_path": str(file_path),
                "voice": voice,
                "speed": speed,
                "file_size": file_size,
                "generated_at": datetime.utcnow().isoformat(),
                "duration_estimate": len(text) / 15  # Rough estimate: ~15 chars per second
            }
            
        except Exception as e:
            raise Exception(f"Failed to generate audio: {str(e)}")
    
    def get_audio_file(self, document_id: str, voice: str = "alloy", speed: float = 1.0) -> Path:
        """Get path to audio file"""
        filename = f"{document_id}_{voice}_{speed}.mp3"
        file_path = AUDIO_DIR / filename
        
        if not file_path.exists():
            raise FileNotFoundError(f"Audio file not found: {filename}")
        
        return file_path
    
    def audio_exists(self, document_id: str, voice: str = "alloy", speed: float = 1.0) -> bool:
        """Check if audio file exists"""
        filename = f"{document_id}_{voice}_{speed}.mp3"
        file_path = AUDIO_DIR / filename
        return file_path.exists()
    
    def delete_audio(self, document_id: str):
        """Delete all audio files for a document"""
        pattern = f"{document_id}_*.mp3"
        deleted_count = 0
        
        for file_path in AUDIO_DIR.glob(pattern):
            file_path.unlink()
            deleted_count += 1
        
        return deleted_count


# Singleton instance
tts_service = TTSService()


async def generate_audio_for_document(
    document_id: str,
    text: str,
    voice: str = "alloy",
    speed: float = 1.0
) -> dict:
    """Generate audio for a document"""
    return await tts_service.generate_audio(document_id, text, voice, speed)
