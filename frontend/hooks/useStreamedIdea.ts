"use client";

import { useCallback, useRef, useState } from "react";

import { streamIdea } from "@/lib/api";

interface StreamState {
  text: string;
  isStreaming: boolean;
  error: string | null;
}

export function useStreamedIdea() {
  const [state, setState] = useState<StreamState>({
    text: "",
    isStreaming: false,
    error: null,
  });
  const abortRef = useRef<AbortController | null>(null);

  const start = useCallback(async (payload: { gap_id?: string; prompt?: string }) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState({ text: "", isStreaming: true, error: null });
    try {
      await streamIdea(
        payload,
        (token) => {
          setState((prev) => ({ ...prev, text: prev.text + token }));
        },
        controller.signal,
      );
      setState((prev) => ({ ...prev, isStreaming: false }));
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        setState((prev) => ({ ...prev, isStreaming: false }));
        return;
      }
      setState({
        text: "",
        isStreaming: false,
        error: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }, []);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setState((prev) => ({ ...prev, isStreaming: false }));
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setState({ text: "", isStreaming: false, error: null });
  }, []);

  return { ...state, start, stop, reset };
}
