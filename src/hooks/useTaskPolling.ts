import { useEffect } from 'react';

interface UseTaskPollingParams {
  taskId: string | null;
  status: string;
  endpoint: string | null;
  onSuccess: (data: any, clearInterval: () => void) => void | Promise<void>;
  onError: (clearInterval: () => void) => void | Promise<void>;
  onCatch?: (error: any, clearInterval: () => void) => void;
  intervalMs?: number;
}

export function useTaskPolling({
  taskId,
  status,
  endpoint,
  onSuccess,
  onError,
  onCatch,
  intervalMs = 3000
}: UseTaskPollingParams) {
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (taskId && status === 'processing' && endpoint) {
      interval = setInterval(async () => {
        const clearThisInterval = () => {
          if (interval) clearInterval(interval);
        };

        try {
          const res = await fetch(endpoint);
          const data = await res.json();
          if (data.status === 'Completed' || data.status === 'success' || data.status === 'completed') {
            await onSuccess(data, clearThisInterval);
          } else if (data.status === 'Error' || data.status === 'failed' || data.status === 'error') {
            await onError(clearThisInterval);
          }
        } catch (e) {
          if (onCatch) {
            onCatch(e, clearThisInterval);
          } else {
            console.error('Polling error:', e);
            clearThisInterval();
          }
        }
      }, intervalMs);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [taskId, status, endpoint, onSuccess, onError, onCatch, intervalMs]);
}
