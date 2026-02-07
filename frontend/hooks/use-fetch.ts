import { useState } from "react";
import { toast } from "sonner";

// Use a generic 'T' that represents the function itself
const useFetch = <T extends (...args: any[]) => Promise<any>>(cb: T) => {

  const [data, setData] = useState<Awaited<ReturnType<T>> | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Used Parameters<T> to ensure 'fn' has the exact same arguments as your action
  const fn = async (...args: Parameters<T>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await cb(...args);
      setData(response);
    } catch (err) {
      const errorInstance = err instanceof Error ? err : new Error(String(err));
      setError(errorInstance);
      toast.error(errorInstance.message);
    } finally {
      setLoading(false);
    }
  }

  return { loading, data, error, fn, setData };
}

export default useFetch;