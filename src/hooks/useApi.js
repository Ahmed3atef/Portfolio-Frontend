import { useCallback, useEffect, useState } from "react";
import { fetchResource, invalidate } from "../services/api";

/** Fetch a cached API resource. Returns { data, error, loading, retry }. */
export default function useApi(path) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    fetchResource(path).then(
      (data) => alive && setState({ data, error: null, loading: false }),
      (error) => alive && setState({ data: null, error, loading: false }),
    );
    return () => {
      alive = false;
    };
  }, [path, attempt]);

  const retry = useCallback(() => {
    invalidate(path);
    setState({ data: null, error: null, loading: true });
    setAttempt((n) => n + 1);
  }, [path]);

  return { ...state, retry };
}
