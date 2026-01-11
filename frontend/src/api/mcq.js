import { useMutation, useQuery } from '@tanstack/react-query';
import apiClient from './client';

// Generate MCQs
export const useGenerateMCQ = () => {
  return useMutation({
    mutationFn: async ({ documentId, numQuestions = 10, difficulty = 'medium' }) => {
      const response = await apiClient.post('/api/mcq/generate', {
        document_id: documentId,
        num_questions: numQuestions,
        difficulty,
      });
      return response.data;
    },
  });
};

// Get MCQs for a document
export const useMCQs = (documentId, difficulty = 'medium') => {
  return useQuery({
    queryKey: ['mcqs', documentId, difficulty],
    queryFn: async () => {
      const response = await apiClient.get(`/api/mcq/${documentId}?difficulty=${difficulty}`);
      return response.data;
    },
    enabled: !!documentId,
  });
};

// Submit quiz answers
export const useSubmitQuiz = () => {
  return useMutation({
    mutationFn: async ({ documentId, answers }) => {
      const response = await apiClient.post('/api/mcq/submit', {
        document_id: documentId,
        answers,
      });
      return response.data;
    },
  });
};

// Get quiz attempts
export const useQuizAttempts = (documentId) => {
  return useQuery({
    queryKey: ['quiz-attempts', documentId],
    queryFn: async () => {
      const response = await apiClient.get(`/api/mcq/attempts/${documentId}`);
      return response.data;
    },
    enabled: !!documentId,
  });
};
