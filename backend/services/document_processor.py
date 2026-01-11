import os
import pdfplumber
from docx import Document as DocxDocument
from datetime import datetime
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings
from database.mongodb import get_database
from database.chromadb_client import add_documents_to_collection, delete_document_chunks
from config import get_settings
from bson import ObjectId

settings = get_settings()


class DocumentProcessor:
    def __init__(self):
        self.embeddings = OpenAIEmbeddings(
            openai_api_key=settings.openai_api_key,
            model="text-embedding-3-small"
        )
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
            length_function=len,
            separators=["\n\n", "\n", " ", ""]
        )

    def extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF file"""
        try:
            text = ""
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
            return text.strip()
        except Exception as e:
            raise Exception(f"Error extracting PDF text: {str(e)}")

    def extract_text_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX file"""
        try:
            doc = DocxDocument(file_path)
            text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
            return text.strip()
        except Exception as e:
            raise Exception(f"Error extracting DOCX text: {str(e)}")

    def extract_text(self, file_path: str, file_type: str) -> str:
        """Extract text based on file type"""
        if file_type == "pdf":
            return self.extract_text_from_pdf(file_path)
        elif file_type == "docx":
            return self.extract_text_from_docx(file_path)
        else:
            raise Exception(f"Unsupported file type: {file_type}")

    def chunk_text(self, text: str) -> list:
        """Split text into chunks"""
        chunks = self.text_splitter.split_text(text)
        return chunks

    def generate_embeddings(self, texts: list) -> list:
        """Generate embeddings for text chunks"""
        embeddings = self.embeddings.embed_documents(texts)
        return embeddings

    async def process_document(self, document_id: str, file_path: str, filename: str, file_type: str):
        """
        Complete document processing pipeline:
        1. Extract text
        2. Chunk text
        3. Generate embeddings
        4. Store in ChromaDB
        5. Update document status
        """
        db = get_database()
        
        try:
            # Update status to processing
            await db.documents.update_one(
                {"_id": ObjectId(document_id)},
                {
                    "$set": {
                        "status": "processing",
                    }
                }
            )

            # Extract text
            text = self.extract_text(file_path, file_type)
            
            if not text or len(text.strip()) < 10:
                raise Exception("No text could be extracted from the document")

            # Chunk text
            chunks = self.chunk_text(text)
            
            if not chunks:
                raise Exception("Failed to create text chunks")

            # Generate embeddings
            embeddings = self.generate_embeddings(chunks)

            # Prepare metadata and IDs for ChromaDB
            chunk_ids = [f"{document_id}_chunk_{i}" for i in range(len(chunks))]
            metadatas = [
                {
                    "document_id": document_id,
                    "filename": filename,
                    "chunk_index": i,
                    "chunk_count": len(chunks)
                }
                for i in range(len(chunks))
            ]

            # Store in ChromaDB
            add_documents_to_collection(
                collection_name="documents",
                documents=chunks,
                embeddings=embeddings,
                metadatas=metadatas,
                ids=chunk_ids
            )

            # Update document status to ready
            await db.documents.update_one(
                {"_id": ObjectId(document_id)},
                {
                    "$set": {
                        "status": "ready",
                        "processed_date": datetime.utcnow(),
                        "chunk_count": len(chunks)
                    }
                }
            )

            print(f"✅ Document {document_id} processed successfully ({len(chunks)} chunks)")

        except Exception as e:
            # Update status to failed
            await db.documents.update_one(
                {"_id": ObjectId(document_id)},
                {
                    "$set": {
                        "status": "failed",
                        "error_message": str(e)
                    }
                }
            )
            print(f"❌ Document processing failed: {str(e)}")
            raise


# Singleton instance
document_processor = DocumentProcessor()
