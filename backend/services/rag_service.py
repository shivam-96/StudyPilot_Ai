from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain.prompts import ChatPromptTemplate
from database.chromadb_client import query_collection
from config import get_settings

settings = get_settings()


class RAGService:
    def __init__(self):
        self.embeddings = OpenAIEmbeddings(
            openai_api_key=settings.openai_api_key,
            model="text-embedding-3-small"
        )
        self.llm = ChatOpenAI(
            openai_api_key=settings.openai_api_key,
            model="gpt-4o-mini",
            temperature=0.3
        )

    def retrieve_relevant_chunks(self, document_id: str, query: str, n_results: int = 5):
        """Retrieve relevant chunks from ChromaDB based on query"""
        # Generate query embedding
        query_embedding = self.embeddings.embed_query(query)
        
        # Query ChromaDB
        results = query_collection(
            collection_name="documents",
            query_embeddings=[query_embedding],
            n_results=n_results,
            where={"document_id": document_id}
        )
        
        return results

    async def chat(self, document_id: str, user_message: str):
        """
        RAG-based chat:
        1. Retrieve relevant chunks
        2. Construct prompt with context
        3. Get LLM response
        """
        # Retrieve relevant chunks
        results = self.retrieve_relevant_chunks(document_id, user_message)
        
        # Extract documents from results
        contexts = results['documents'][0] if results['documents'] else []
        
        if not contexts:
            return {
                "response": "I couldn't find relevant information in the document to answer your question. Could you please rephrase or ask something else?",
                "sources": []
            }

        # Construct context string
        context_text = "\n\n".join([f"[Context {i+1}]: {ctx}" for i, ctx in enumerate(contexts)])

        # Create prompt
        prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a helpful AI tutor assistant. Answer the user's question based ONLY on the provided context from their study materials.

Rules:
- Use only the information from the context provided
- If the answer is not in the context, say so clearly
- Be concise and educational
- Use simple language suitable for learning
- If relevant, break down complex concepts into simpler terms

Context:
{context}
"""),
            ("user", "{question}")
        ])

        # Get response from LLM
        chain = prompt | self.llm
        response = await chain.ainvoke({
            "context": context_text,
            "question": user_message
        })

        return {
            "response": response.content,
            "sources": contexts[:3]  # Return top 3 source chunks
        }


# Singleton instance
rag_service = RAGService()
