import { useEffect, useRef, useState } from 'react';

export function useTaskData({ api, filters }) {
  const [snapshot, setSnapshot] = useState({ tasks: [], categories: [], meta: { total: 0 } });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);
  const mounted = useRef(false);
  const mutation = useRef(null);
  const { q, completed, priority, categoryId } = filters;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const controller = mutation.current;
      mutation.current = null;
      controller?.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      setStatus('loading');
      setError(null);
      try {
        const nextSnapshot = await api.loadInitialData({ q, completed, priority, categoryId }, { signal });
        if (signal.aborted) return;
        setSnapshot(nextSnapshot);
        setStatus('ready');
      } catch (loadError) {
        if (signal.aborted) return;
        setError(loadError);
        setStatus('error');
      }
    }

    load();
    return () => controller.abort();
  }, [api, q, completed, priority, categoryId, revision]);

  function refresh() {
    setRevision(previous => previous + 1);
  }

  async function mutate(operation) {
    if (!mounted.current || mutation.current) return false;
    const controller = new AbortController();
    const { signal } = controller;
    mutation.current = controller;
    setPending(true);
    setMutationError(null);

    try {
      await operation({ signal });
      if (signal.aborted) return false;
      refresh();
      return true;
    } catch (operationError) {
      if (!signal.aborted) setMutationError(operationError);
      return false;
    } finally {
      if (mutation.current === controller) {
        mutation.current = null;
        setPending(false);
      }
    }
  }

  return {
    snapshot, status, error, mutationError, pending, refresh,
    saveTask(id, value) {
      return mutate(options => id === null
        ? api.createTask(value, options)
        : api.updateTask(id, value, options));
    },
    toggleTask(task) {
      return mutate(options => api.setTaskCompleted(task.id, !task.completed, options));
    },
    deleteTask(id) {
      return mutate(options => api.deleteTask(id, options));
    },
    resetData() {
      return mutate(options => api.resetDemoData(options));
    },
  };
}
