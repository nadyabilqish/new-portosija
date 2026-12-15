import { useId, useState, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import { cn } from "../../utils/format";

interface TagInputProps {
  id?: string;
  value: string[];
  onChange: (value: string[]) => void;
  suggestions?: readonly string[];
  placeholder?: string;
  /** Maximum number of values. Ignored in single mode. */
  max?: number;
  /** Single-select combobox behaviour: one value, freely typed. */
  single?: boolean;
  label: string;
  hint?: string;
  className?: string;
  disabled?: boolean;
  /** Show the suggestion chips. Defaults to true. */
  showSuggestions?: boolean;
}

function dedupe(values: string[]): string[] {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = value.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Chips + free text. Used for areas of interest, project categories, and
 * visual styles so custom values are first-class alongside the suggestions.
 */
export function TagInput({
  id,
  value,
  onChange,
  suggestions = [],
  placeholder = "Type and press Enter",
  max = 10,
  single = false,
  label,
  hint,
  className,
  disabled,
  showSuggestions = true,
}: TagInputProps) {
  const reactId = useId();
  const inputId = id ?? `tag-input-${reactId}`;
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");

  const commit = (raw: string) => {
    const next = raw.trim().replace(/\s+/g, " ");
    if (!next) return;
    setNotice("");

    if (single) {
      onChange([next]);
      setDraft("");
      return;
    }

    const merged = dedupe([...value, next]);
    if (merged.length === value.length) {
      setNotice(`“${next}” is already added.`);
      setDraft("");
      return;
    }
    if (merged.length > max) {
      setNotice(`You can add up to ${max}.`);
      setDraft("");
      return;
    }
    onChange(merged);
    setDraft("");
  };

  const remove = (tag: string) => {
    setNotice("");
    onChange(value.filter((item) => item !== tag));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commit(single ? event.currentTarget.value : draft);
      return;
    }
    if (event.key === "Backspace" && !single && draft === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const available = suggestions.filter(
    (suggestion) => !value.some((item) => item.toLowerCase() === suggestion.toLowerCase()),
  );

  if (single) {
    return (
      <div className={cn("space-y-2", className)}>
        <div className="relative">
          <input
            id={inputId}
            value={value[0] ?? ""}
            onChange={(event) => onChange([event.target.value])}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            aria-label={label}
            className="field h-11 pr-9"
          />
          {value[0] && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="absolute right-1 top-1 grid size-9 place-items-center text-ink-faint transition hover:text-signal"
              aria-label={`Clear ${label.toLowerCase()}`}
            >
              <X size={13} />
            </button>
          )}
        </div>
        {showSuggestions && available.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {available.slice(0, 8).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => commit(suggestion)}
                disabled={disabled}
                className="inline-flex min-h-8 items-center gap-1 border border-line bg-canvas px-2.5 py-1 text-[0.6875rem] font-medium text-ink-soft transition hover:border-electric hover:text-electric disabled:opacity-60"
              >
                <Plus size={10} /> {suggestion}
              </button>
            ))}
          </div>
        )}
        {(hint || notice) && (
          <p className="text-[0.6875rem] leading-relaxed text-ink-faint">{notice || hint}</p>
        )}
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="border border-line bg-paper focus-within:border-electric">
        {value.length > 0 && (
          <ul className="flex flex-wrap gap-1.5 border-b border-line p-2">
            {value.map((tag) => (
              <li
                key={tag}
                className="inline-flex items-center gap-1 bg-canvas px-2 py-1 text-xs text-ink"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => remove(tag)}
                  disabled={disabled}
                  className="text-ink-faint transition hover:text-signal disabled:opacity-60"
                  aria-label={`Remove ${tag}`}
                >
                  <X size={12} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          id={inputId}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => commit(draft)}
          placeholder={value.length >= max ? `Limit of ${max} reached` : placeholder}
          disabled={disabled || value.length >= max}
          aria-label={label}
          className="h-11 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint disabled:cursor-not-allowed"
        />
      </div>

      {showSuggestions && available.length > 0 && value.length < max && (
        <div className="flex flex-wrap gap-1.5">
          {available.slice(0, 10).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => commit(suggestion)}
              disabled={disabled}
              className="inline-flex min-h-8 items-center gap-1 border border-dashed border-line px-2.5 py-1 text-[0.6875rem] font-medium text-ink-soft transition hover:border-electric hover:text-electric disabled:opacity-60"
            >
              <Plus size={10} /> {suggestion}
            </button>
          ))}
        </div>
      )}

      {(hint || notice) && (
        <p className={cn("text-[0.6875rem] leading-relaxed", notice ? "text-signal" : "text-ink-faint")}>
          {notice || hint}
        </p>
      )}
    </div>
  );
}
