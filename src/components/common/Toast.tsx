import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { cn } from "../../utils/format";

type ToastTone = "success" | "error" | "info";

interface ToastInput {
  title: string;
  message?: string;
  tone?: ToastTone;
}

interface ToastItem extends ToastInput {
  id: number;
  tone: ToastTone;
}

interface ToastContextValue {
  toast: (input: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const toneStyles: Record<ToastTone, string> = {
  success: "border-emerald-700/20 bg-[#f2f8f3]",
  error: "border-signal/25 bg-[#fdf3f1]",
  info: "border-electric/25 bg-[#f2f4ff]",
};

const toneIcons: Record<ToastTone, ReactNode> = {
  success: <CircleCheck size={18} className="text-emerald-700" />,
  error: <CircleAlert size={18} className="text-signal" />,
  info: <Info size={18} className="text-electric" />,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const remove = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      counter.current += 1;
      const id = counter.current;
      setItems((current) => [...current, { ...input, id, tone: input.tone ?? "success" }]);
      window.setTimeout(() => remove(id), 4600);
    },
    [remove],
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2"
        aria-live="polite"
        aria-atomic="false"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "animate-fade-up pointer-events-auto flex items-start gap-3 border p-4 shadow-lg",
              toneStyles[item.tone],
            )}
          >
            <span className="mt-0.5 shrink-0">{toneIcons[item.tone]}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">{item.title}</p>
              {item.message && (
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">{item.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => remove(item.id)}
              className="shrink-0 text-ink-faint transition hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider.");
  return context;
}
