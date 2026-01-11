import { useMutation, useQuery } from '@tanstack/react-query';
import apiClient from './client';

// Generate summary
export const useGenerateSummary = () => {
  return useMutation({
    mutationFn: async ({ documentId, easyLanguage = false }) => {
      const response = await apiClient.post('/api/summary/generate', {
        document_id: documentId,
        easy_language: easyLanguage,
      });
      return response.data;
    },
  });
};

// Get summary
export const useSummary = (documentId) => {
  return useQuery({
    queryKey: ['summary', documentId],
    queryFn: async () => {
      const response = await apiClient.get(`/api/summary/${documentId}`);
      return response.data;
    },
    enabled: !!documentId,
  });
};
