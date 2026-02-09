'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { toast } from '@/components/ui/Toast';
import type { EcoFlowCredentials } from '@/types/api';

export function useStoreCredentials() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (creds: EcoFlowCredentials) =>
      apiClient.storeCredentials(creds.accessKey, creds.secretKey, creds.label),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      toast('Credentials saved successfully', 'success');
    },
    onError: (err: Error) => {
      toast(err.message || 'Failed to save credentials', 'error');
    },
  });
}

export function useDeleteCredentials() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiClient.deleteCredentials(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      toast('Credentials deleted', 'success');
    },
    onError: (err: Error) => {
      toast(err.message || 'Failed to delete credentials', 'error');
    },
  });
}
