from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from datetime import datetime, timedelta
from config import get_settings
import json

settings = get_settings()


class ScheduleService:
    def __init__(self):
        self.llm = ChatOpenAI(
            openai_api_key=settings.openai_api_key,
            model="gpt-4o-mini",
            temperature=0.5
        )

    async def generate_schedule(
        self, 
        document_id: str, 
        exam_date: str, 
        difficulty: str,
        document_title: str
    ):
        """
        Generate a study schedule based on exam date and difficulty
        """
        # Calculate days until exam
        try:
            from datetime import timezone
            exam_datetime = datetime.fromisoformat(exam_date.replace('Z', '+00:00'))
            today = datetime.now(timezone.utc)
            days_until_exam = (exam_datetime - today).days
            
            if days_until_exam < 0:
                raise Exception("Exam date must be in the future")
                
        except Exception as e:
            raise Exception(f"Invalid exam date format: {str(e)}")

        # Create schedule generation prompt
        prompt = ChatPromptTemplate.from_messages([
            ("system", """You are an expert study planner. Create a detailed, day-by-day study schedule.

Instructions:
- Divide the study material into logical daily portions
- Include revision days (especially near the end)
- Use spaced repetition principles
- Balance learning new content with reviewing
- Account for the difficulty level
- Make it realistic and achievable

Difficulty levels:
- Easy: More time for each topic, lots of revision
- Medium: Balanced pace with regular revision
- Hard: Faster pace, requires more daily effort

Return a JSON object with this structure:
{{
  "total_days": <number>,
  "difficulty": "<difficulty>",
  "exam_date": "<date>",
  "schedule": [
    {{
      "day": 1,
      "date": "<date>",
      "topics": ["Topic 1", "Topic 2"],
      "activities": ["Read chapters", "Take notes", "Practice problems"],
      "duration": "2-3 hours",
      "type": "learning"  // or "revision" or "practice" or "rest"
    }}
  ],
  "tips": ["Tip 1", "Tip 2"]
}}
"""),
            ("user", """Create a study schedule with these details:

Document: {document_title}
Exam Date: {exam_date}
Days Available: {days_until_exam}
Difficulty Level: {difficulty}

Generate a comprehensive day-by-day study plan.""")
        ])

        # Generate schedule
        chain = prompt | self.llm
        response = await chain.ainvoke({
            "document_title": document_title,
            "exam_date": exam_date,
            "days_until_exam": days_until_exam,
            "difficulty": difficulty
        })

        # Parse JSON response
        try:
            # Try to extract JSON from response
            content = response.content
            
            # Find JSON in response (in case there's extra text)
            start_idx = content.find('{')
            end_idx = content.rfind('}') + 1
            
            if start_idx != -1 and end_idx > start_idx:
                json_str = content[start_idx:end_idx]
                schedule_data = json.loads(json_str)
            else:
                # Fallback: create a simple structure
                schedule_data = {
                    "total_days": days_until_exam,
                    "difficulty": difficulty,
                    "exam_date": exam_date,
                    "raw_response": content
                }
        except:
            # Fallback if JSON parsing fails
            schedule_data = {
                "total_days": days_until_exam,
                "difficulty": difficulty,
                "exam_date": exam_date,
                "raw_response": response.content
            }

        return schedule_data


# Singleton instance
schedule_service = ScheduleService()
