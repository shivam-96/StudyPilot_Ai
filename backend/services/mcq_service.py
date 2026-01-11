"""
MCQ (Multiple Choice Question) Generation Service
Generates assessment questions from document content using OpenAI
"""
from openai import OpenAI
from typing import List, Dict
import json
from config import get_settings
from database.chromadb_client import query_collection

settings = get_settings()
client = OpenAI(api_key=settings.openai_api_key)


class MCQService:
    """Service for generating and managing MCQs"""
    
    def __init__(self):
        self.client = client
    
    async def generate_mcqs(
        self,
        document_id: str,
        num_questions: int = 10,
        difficulty: str = "medium"
    ) -> Dict:
        """
        Generate MCQs from document content
        
        Args:
            document_id: ID of the document
            num_questions: Number of questions to generate
            difficulty: easy, medium, or hard
            
        Returns:
            Dictionary containing questions, options, answers, and explanations
        """
        # Retrieve relevant content from vector store
        # Use empty query to get random chunks for comprehensive coverage
        results = query_collection(
            collection_name="documents",
            query_embeddings=[[0.0] * 1536],  # Dummy embedding
            n_results=min(num_questions * 3, 30),  # Get more chunks for variety
            where={"document_id": document_id}
        )
        
        if not results['documents'][0]:
            raise ValueError(f"No content found for document {document_id}")
        
        # Combine chunks for context
        content_chunks = results['documents'][0]
        combined_content = "\n\n".join(content_chunks[:20])  # Limit to avoid token limits
        
        # Create prompt for MCQ generation
        prompt = self._create_mcq_prompt(combined_content, num_questions, difficulty)
        
        # Generate MCQs using OpenAI
        response = self.client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert educator creating high-quality multiple choice questions for assessment purposes."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7,
            response_format={"type": "json_object"}
        )
        
        # Parse response
        mcq_data = json.loads(response.choices[0].message.content)
        
        return {
            "document_id": document_id,
            "difficulty": difficulty,
            "questions": mcq_data.get("questions", []),
            "total_questions": len(mcq_data.get("questions", []))
        }
    
    def _create_mcq_prompt(self, content: str, num_questions: int, difficulty: str) -> str:
        """Create prompt for MCQ generation"""
        
        difficulty_guidelines = {
            "easy": "Focus on recall and basic understanding. Questions should be straightforward.",
            "medium": "Mix of recall, understanding, and application. Moderate complexity.",
            "hard": "Emphasize analysis, synthesis, and evaluation. Complex scenarios."
        }
        
        prompt = f"""Based on the following content, generate {num_questions} multiple choice questions.

Difficulty Level: {difficulty.upper()}
{difficulty_guidelines.get(difficulty, difficulty_guidelines['medium'])}

Content:
{content}

Generate questions in the following JSON format:
{{
    "questions": [
        {{
            "question": "The question text",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correct_answer": 0,
            "explanation": "Detailed explanation of why this is correct",
            "difficulty": "{difficulty}"
        }}
    ]
}}

Requirements:
1. Each question should have exactly 4 options
2. correct_answer should be the index (0-3) of the correct option
3. Provide clear, detailed explanations
4. Questions should be diverse and cover different aspects of the content
5. Avoid trick questions
6. Make distractors plausible but clearly incorrect

Return ONLY the JSON object, no additional text.
"""
        return prompt


# Global instance
mcq_service = MCQService()


async def generate_mcqs_for_document(
    document_id: str,
    num_questions: int = 10,
    difficulty: str = "medium"
) -> Dict:
    """Generate MCQs for a document"""
    return await mcq_service.generate_mcqs(document_id, num_questions, difficulty)
