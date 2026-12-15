import { useCallback, useEffect, useRef, useState } from "react";

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApiData<T>(loader: () => Promise<T>, key: string) {
  const loaderRef = useRef(loader);
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    loaderRef.current = loader;
  });

  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, loading: true, error: null }));
    loaderRef
      .current()
      .then((data) => {
        if (active) setState({ data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            data: null,
            loading: false,
            error: error instanceof Error ? error.message : "Something went wrong.",
          });
        }
      });
    return () => {
      active = false;
    };
  }, [key, tick]);

  const reload = useCallback(() => {
    setTick((value) => value + 1);
  }, []);

  return { ...state, reload };
}
