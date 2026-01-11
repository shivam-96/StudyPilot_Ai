from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from database.chromadb_client import query_collection
from config import get_settings

settings = get_settings()


class SummaryService:
    def __init__(self):
        self.llm = ChatOpenAI(
            openai_api_key=settings.openai_api_key,
            model="gpt-4o-mini",
            temperature=0.3
        )

    def get_all_chunks(self, document_id: str):
        """Get all chunks for a document from ChromaDB"""
        # Use a generic query to get all chunks
        # We'll use an empty embedding search with high n_results
        results = query_collection(
            collection_name="documents",
            query_embeddings=[[0.0] * 1536],  # Dummy embedding
            n_results=100,  # Get many chunks
            where={"document_id": document_id}
        )
        
        if results and results['documents']:
            chunks = results['documents'][0]
            metadatas = results['metadatas'][0] if results['metadatas'] else []
            
            # Sort chunks by chunk_index if available
            if metadatas:
                chunk_pairs = list(zip(chunks, metadatas))
                chunk_pairs.sort(key=lambda x: x[1].get('chunk_index', 0))
                chunks = [pair[0] for pair in chunk_pairs]
            
            return chunks
        return []

    async def generate_summary(self, document_id: str, easy_language: bool = False):
        """
        Generate document summary
        - For shorter documents: single summary
        - For longer documents: section-wise + overall summary
        """
        # Get all chunks
        chunks = self.get_all_chunks(document_id)
        
        if not chunks:
            raise Exception("No content found for this document")

        # Combine chunks (with limit to avoid token overload)
        full_text = "\n\n".join(chunks[:50])  # Limit to first 50 chunks
        
        language_instruction = "Use very simple, easy-to-understand language suitable for beginners. Explain concepts as if teaching a middle school student." if easy_language else "Use clear, professional language."

        # Create summarization prompt
        prompt = ChatPromptTemplate.from_messages([
            ("system", f"""You are an expert educational content summarizer. Create a comprehensive summary of the provided content.

Instructions:
- Create a well-structured summary with main topics and key points
- Use bullet points for clarity
- {language_instruction}
- Highlight the most important concepts
- Include main takeaways at the end

Format your response with clear sections and bullet points."""),
            ("user", "Please summarize the following content:\n\n{content}")
        ])

        # Generate summary
        chain = prompt | self.llm
        response = await chain.ainvoke({"content": full_text})

        return {
            "summary": response.content,
            "chunk_count": len(chunks),
            "easy_language": easy_language
        }


# Singleton instance
summary_service = SummaryService()
