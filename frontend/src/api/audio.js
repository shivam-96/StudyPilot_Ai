import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from './client';

// Generate audio
export const useGenerateAudio = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ documentId, voice = 'alloy', speed = 1.0 }) => {
      const response = await apiClient.post('/api/audio/generate', {
        document_id: documentId,
        voice,
        speed,
      });
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['audio', variables.documentId] });
    },
  });
};

// Get audio info
export const useAudioInfo = (documentId, voice = 'alloy', speed = 1.0) => {
  return useQuery({
    queryKey: ['audio', documentId, voice, speed],
    queryFn: async () => {
      const response = await apiClient.get(`/api/audio/${documentId}`, {
        params: { voice, speed },
      });
      return response.data;
    },
    enabled: !!documentId,
    retry: false,
  });
};

// Get audio stream URL
export const getAudioStreamUrl = (documentId, voice = 'alloy', speed = 1.0) => {
  const baseURL = apiClient.defaults.baseURL || 'http://localhost:8000';
  return `${baseURL}/api/audio/stream/${documentId}?voice=${voice}&speed=${speed}`;
};

// Get audio download URL
export const getAudioDownloadUrl = (documentId, voice = 'alloy', speed = 1.0) => {
  const baseURL = apiClient.defaults.baseURL || 'http://localhost:8000';
  return `${baseURL}/api/audio/download/${documentId}?voice=${voice}&speed=${speed}`;
};

// Delete audio
export const useDeleteAudio = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (documentId) => {
      const response = await apiClient.delete(`/api/audio/${documentId}`);
      return response.data;
    },
    onSuccess: (data, documentId) => {
      queryClient.invalidateQueries({ queryKey: ['audio', documentId] });
    },
  });
};
