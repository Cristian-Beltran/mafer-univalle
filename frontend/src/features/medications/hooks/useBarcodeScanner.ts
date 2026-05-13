import { useEffect, useRef, useState } from "react";

export function useBarcodeScanner(enabled = true) {
  const [lastScan, setLastScan] = useState<string | null>(null);
  const bufferRef = useRef("");
  const timeoutRef = useRef<number | null>(null);
  const lastEmitRef = useRef<{ value: string; at: number } | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const resetBuffer = () => {
      bufferRef.current = "";
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "Enter") {
        const value = bufferRef.current.trim();
        if (value.length >= 3) {
          event.preventDefault();
          const now = Date.now();
          const last = lastEmitRef.current;
          const isDuplicate = last && last.value === value && now - last.at < 800;
          if (!isDuplicate) {
            lastEmitRef.current = { value, at: now };
            setLastScan(value);
          }
        }
        resetBuffer();
        return;
      }

      if (event.key.length === 1) {
        bufferRef.current += event.key;
        if (timeoutRef.current) {
          window.clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = window.setTimeout(() => {
          resetBuffer();
        }, 120);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      resetBuffer();
    };
  }, [enabled]);

  return {
    lastScan,
    clearLastScan: () => setLastScan(null),
  };
}
