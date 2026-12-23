import { create } from 'zustand';
import { useEffect } from 'react';

const useToast = create<{ text: string; n: number }>(() => ({ text: '', n: 0 }));
export const toast = (text: string) => useToast.setState((s) => ({ text, n: s.n + 1 }));
export function Toaster() {
  const { text, n } = useToast();
  useEffect(() => {
    if (!text) return;
    const id = setTimeout(() => useToast.setState({ text: '' }), 4200);
    return () => clearTimeout(id);
  }, [text, n]);
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[130] flex justify-center px-4"
    >
      {text && (
        <p className="rounded-md border border-parchment/30 bg-ink px-5 py-3 font-semibold text-parchment shadow-xl">
          {text}
        </p>
      )}
    </div>
  );
}
