import { useMutation, useQuery } from '@tanstack/react-query';
import apiClient from './client';

// Generate study schedule
export const useGenerateSchedule = () => {
  return useMutation({
    mutationFn: async ({ documentId, examDate, difficulty }) => {
      const response = await apiClient.post('/api/schedule/generate', {
        document_id: documentId,
        exam_date: examDate,
        difficulty: difficulty,
      });
      return response.data;
    },
  });
};

// Get schedules for a document
export const useGetSchedules = (documentId) => {
  return useQuery({
    queryKey: ['schedules', documentId],
    queryFn: async () => {
      const response = await apiClient.get(`/api/schedule/${documentId}`);
      return response.data.schedules;
    },
    enabled: !!documentId,
  });
};
