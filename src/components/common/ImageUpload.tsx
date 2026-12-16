import { useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { cn } from "../../utils/format";
import { IMAGE_ACCEPT } from "../../utils/image";
import { uploadToStorage, type StorageBucket } from "../../lib/storage";

interface ImageUploadProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  /** Supabase Storage bucket. Defaults to the public avatars bucket. */
  bucket?: StorageBucket;
  label?: string;
  hint?: string;
  shape?: "square" | "circle";
  /** Size of the preview tile. */
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  onError?: (message: string) => void;
}

const sizeClasses = {
  sm: "size-16",
  md: "size-24",
  lg: "size-32",
};

/**
 * Single-image uploader. Files are resized client-side and handed back as a
 * data URL, so callers never need to handle Files, object URLs, or cleanup.
 */
export function ImageUpload({
  id,
  value,
  onChange,
  bucket = "avatars",
  label = "Image",
  hint,
  shape = "square",
  size = "md",
  className,
  disabled,
  onError,
}: ImageUploadProps) {
  const reactId = useId();
  const inputId = id ?? `image-upload-${reactId}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const uploaded = await uploadToStorage(bucket, file);
      onChange(uploaded.url);
    } catch (uploadError) {
      const message =
        uploadError instanceof Error ? uploadError.message : "That image could not be uploaded.";
      setError(message);
      onError?.(message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || busy}
          className={cn(
            "relative grid shrink-0 place-items-center overflow-hidden border border-dashed border-line bg-canvas text-ink-faint transition hover:border-electric hover:text-electric disabled:opacity-60",
            sizeClasses[size],
            shape === "circle" ? "rounded-full" : "rounded-[3px]",
          )}
          aria-label={value ? `Replace ${label.toLowerCase()}` : `Upload ${label.toLowerCase()}`}
        >
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : busy ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <ImagePlus size={20} />
          )}
          {busy && value && (
            <span className="absolute inset-0 grid place-items-center bg-navy/50 text-white">
              <Loader2 size={18} className="animate-spin" />
            </span>
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={disabled || busy}
              className="inline-flex min-h-9 items-center gap-1.5 border border-line bg-paper px-3 text-xs font-semibold text-ink transition hover:border-ink disabled:opacity-60"
            >
              {busy ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
              {value ? "Replace image" : "Upload image"}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setError("");
                }}
                disabled={disabled || busy}
                className="inline-flex min-h-9 items-center gap-1.5 border border-line bg-paper px-3 text-xs font-semibold text-ink-soft transition hover:border-signal hover:text-signal disabled:opacity-60"
              >
                <Trash2 size={13} /> Remove
              </button>
            )}
          </div>
          <p className="text-[0.6875rem] leading-relaxed text-ink-faint">
            {hint ?? "PNG, JPG or WEBP. Uploaded to your Supabase Storage."}
          </p>
          {error && (
            <p className="text-[0.6875rem] font-medium text-signal" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        disabled={disabled}
        onChange={(event) => void handleFiles(event.target.files)}
      />
    </div>
  );
}

interface MultiImageUploadProps {
  values: string[];
  onChange: (values: string[]) => void;
  max?: number;
  /** Supabase Storage bucket. Defaults to the public project-images bucket. */
  bucket?: StorageBucket;
  label?: string;
  hint?: string;
  className?: string;
  disabled?: boolean;
  onError?: (message: string) => void;
}

/**
 * Ordered gallery uploader. Files are compressed one by one so large batches
 * cannot lock the main thread, and every tile can be re-ordered or removed.
 */
export function MultiImageUpload({
  values,
  onChange,
  max = 7,
  bucket = "project-images",
  label = "Gallery",
  hint,
  className,
  disabled,
  onError,
}: MultiImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError("");
    setBusy(true);
    const added: string[] = [];
    try {
      for (const file of Array.from(files)) {
        if (values.length + added.length >= max) break;
        const uploaded = await uploadToStorage(bucket, file, { maxSize: 1400, quality: 0.8 });
        added.push(uploaded.url);
      }
      if (added.length) onChange([...values, ...added].slice(0, max));
      if (values.length + added.length >= max && files.length > added.length) {
        setError(`Only ${max} gallery images are stored. Extra files were skipped.`);
      }
    } catch (uploadError) {
      const message =
        uploadError instanceof Error ? uploadError.message : "That image could not be uploaded.";
      setError(message);
      onError?.(message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= values.length) return;
    const next = [...values];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {values.map((value, index) => (
          <div key={`${value.slice(0, 32)}-${index}`} className="space-y-1.5">
            <div className="relative aspect-[4/3] overflow-hidden border border-line bg-canvas">
              <img src={value} alt={`${label} ${index + 1}`} className="h-full w-full object-cover" />
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={disabled || index === 0}
                className="grid size-9 place-items-center border border-line bg-paper text-ink-soft transition hover:border-ink disabled:opacity-40"
                aria-label={`Move image ${index + 1} earlier`}
              >
                <ArrowLeft size={13} />
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={disabled || index === values.length - 1}
                className="grid size-9 place-items-center border border-line bg-paper text-ink-soft transition hover:border-ink disabled:opacity-40"
                aria-label={`Move image ${index + 1} later`}
              >
                <ArrowRight size={13} />
              </button>
              <button
                type="button"
                onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}
                disabled={disabled}
                className="grid size-9 place-items-center border border-line bg-paper text-ink-soft transition hover:border-signal hover:text-signal disabled:opacity-40"
                aria-label={`Remove image ${index + 1}`}
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}

        {values.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || busy}
            className="flex min-h-28 flex-col items-center justify-center gap-2 border border-dashed border-line bg-canvas p-3 text-ink-faint transition hover:border-electric hover:text-electric disabled:opacity-60"
          >
            {busy ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
            <span className="text-[0.6875rem] font-semibold">Add images</span>
          </button>
        )}
      </div>

      <p className="text-[0.6875rem] leading-relaxed text-ink-faint">
        {hint ?? `Up to ${max} images. PNG, JPG or WEBP. Re-order with the arrows.`}
      </p>
      {error && (
        <p className="text-[0.6875rem] font-medium text-signal" role="alert">
          {error}
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        className="sr-only"
        disabled={disabled}
        onChange={(event) => void handleFiles(event.target.files)}
      />
    </div>
  );
}
