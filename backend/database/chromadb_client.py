"""
Simple in-memory vector store to replace ChromaDB for Python 3.14 compatibility.
This is a temporary workaround until ChromaDB supports Python 3.14.
"""
from typing import List, Dict, Any
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity


class InMemoryVectorStore:
    """Simple in-memory vector database"""
    
    def __init__(self):
        self.collections = {}
    
    def get_or_create_collection(self, collection_name: str = "documents"):
        """Get or create a collection"""
        if collection_name not in self.collections:
            self.collections[collection_name] = {
                "documents": [],
                "embeddings": [],
                "metadatas": [],
                "ids": []
            }
        return collection_name
    
    def add_documents(self, collection_name: str, documents: List[str], 
                     embeddings: List[List[float]], metadatas: List[Dict], ids: List[str]):
        """Add documents to collection"""
        collection = self.collections.get(collection_name)
        if not collection:
            collection_name = self.get_or_create_collection(collection_name)
            collection = self.collections[collection_name]
        
        collection["documents"].extend(documents)
        collection["embeddings"].extend(embeddings)
        collection["metadatas"].extend(metadatas)
        collection["ids"].extend(ids)
    
    def query(self, collection_name: str, query_embeddings: List[List[float]], 
             n_results: int = 5, where: Dict = None) -> Dict:
        """Query collection with similarity search"""
        collection = self.collections.get(collection_name)
        if not collection or not collection["embeddings"]:
            return {"documents": [[]], "metadatas": [[]], "distances": [[]]}
        
        # Convert to numpy arrays
        query_emb = np.array(query_embeddings)
        stored_embs = np.array(collection["embeddings"])
        
        # Calculate cosine similarity
        similarities = cosine_similarity(query_emb, stored_embs)[0]
        
        # Filter by metadata if provided
        valid_indices = list(range(len(collection["documents"])))
        if where:
            valid_indices = [
                i for i in valid_indices
                if all(collection["metadatas"][i].get(k) == v for k, v in where.items())
            ]
        
        if not valid_indices:
            return {"documents": [[]], "metadatas": [[]], "distances": [[]]}
        
        # Get top N results from valid indices
        valid_sims = [(similarities[i], i) for i in valid_indices]
        valid_sims.sort(reverse=True, key=lambda x: x[0])
        top_indices = [idx for _, idx in valid_sims[:n_results]]
        
        # Return results
        return {
            "documents": [[collection["documents"][i] for i in top_indices]],
            "metadatas": [[collection["metadatas"][i] for i in top_indices]],
            "distances": [[1 - similarities[i] for i in top_indices]]  # Convert similarity to distance
        }
    
    def delete(self, collection_name: str, where: Dict):
        """Delete documents matching metadata filter"""
        collection = self.collections.get(collection_name)
        if not collection:
            return
        
        # Find indices to keep
        indices_to_keep = [
            i for i in range(len(collection["documents"]))
            if not all(collection["metadatas"][i].get(k) == v for k, v in where.items())
        ]
        
        # Rebuild collection with only kept indices
        collection["documents"] = [collection["documents"][i] for i in indices_to_keep]
        collection["embeddings"] = [collection["embeddings"][i] for i in indices_to_keep]
        collection["metadatas"] = [collection["metadatas"][i] for i in indices_to_keep]
        collection["ids"] = [collection["ids"][i] for i in indices_to_keep]


# Global instance
_vector_store = InMemoryVectorStore()


def get_or_create_collection(collection_name: str = "documents"):
    """Get or create a ChromaDB collection (in-memory version)"""
    return _vector_store.get_or_create_collection(collection_name)


def add_documents_to_collection(
    collection_name: str,
    documents: list,
    embeddings: list,
    metadatas: list,
    ids: list
):
    """Add documents with embeddings to vector store"""
    _vector_store.add_documents(collection_name, documents, embeddings, metadatas, ids)


def query_collection(
    collection_name: str,
    query_embeddings: list,
    n_results: int = 5,
    where: dict = None
):
    """Query vector store with embeddings"""
    return _vector_store.query(collection_name, query_embeddings, n_results, where)


def delete_document_chunks(collection_name: str, document_id: str):
    """Delete all chunks for a specific document"""
    _vector_store.delete(collection_name, where={"document_id": document_id})
