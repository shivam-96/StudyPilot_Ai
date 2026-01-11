import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from './client';

// Upload document
export const useUploadDocument = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await apiClient.post('/api/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
};

// Get all documents
export const useDocuments = () => {
  return useQuery({
    queryKey: ['documents'],
    queryFn: async () => {
      const response = await apiClient.get('/api/documents');
      return response.data.documents;
    },
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    refetchInterval: (data) => {
      // Only poll if we have data AND there are processing documents
      if (!Array.isArray(data) || data.length === 0) return false;
      
      const hasProcessing = data.some(doc => 
        doc.status === 'uploading' || doc.status === 'processing'
      );
      return hasProcessing ? 2000 : false;
    },
  });
};

// Get single document
export const useDocument = (documentId) => {
  return useQuery({
    queryKey: ['document', documentId],
    queryFn: async () => {
      const response = await apiClient.get(`/api/documents/${documentId}`);
      return response.data;
    },
    enabled: !!documentId,
  });
};

// Get document status (with polling)
export const useDocumentStatus = (documentId, interval = 2000) => {
  return useQuery({
    queryKey: ['documentStatus', documentId],
    queryFn: async () => {
      const response = await apiClient.get(`/api/documents/${documentId}/status`);
      return response.data;
    },
    enabled: !!documentId,
    refetchInterval: (data) => {
      // Stop polling when document is ready or failed
      if (data?.status === 'ready' || data?.status === 'failed') {
        return false;
      }
      return interval;
    },
  });
};

// Delete document
export const useDeleteDocument = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (documentId) => {
      const response = await apiClient.delete(`/api/documents/${documentId}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
};
