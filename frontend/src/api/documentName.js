import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from './client';

// Update document name
export const useUpdateDocumentName = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ documentId, customName }) => {
      const response = await apiClient.patch(`/api/documents/${documentId}/name`, {
        custom_name: customName,
      });
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['document', variables.documentId] });
    },
  });
};
