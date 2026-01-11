import { useMutation, useQuery } from '@tanstack/react-query';
import apiClient from './client';

// Send chat message
export const useSendMessage = () => {
  return useMutation({
    mutationFn: async ({ documentId, message }) => {
      const response = await apiClient.post('/api/chat', {
        document_id: documentId,
        message: message,
      });
      return response.data;
    },
  });
};

// Get chat history
export const useChatHistory = (documentId) => {
  return useQuery({
    queryKey: ['chatHistory', documentId],
    queryFn: async () => {
      const response = await apiClient.get(`/api/chat/history/${documentId}`);
      return response.data.messages;
    },
    enabled: !!documentId,
  });
};
