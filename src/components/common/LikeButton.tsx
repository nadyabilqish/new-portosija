import { Heart } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { useAuth } from "../../context/AuthContext";
import { likesApi } from "../../services/api";
import type { LikeTargetType } from "../../types";
import { cn } from "../../utils/format";
import { useToast } from "./Toast";

interface LikeButtonProps {
  itemType: LikeTargetType;
  itemId: string;
  count: number;
  liked?: boolean;
  className?: string;
  style?: CSSProperties;
  label?: string;
  showLabel?: boolean;
}

export function LikeButton({
  itemType,
  itemId,
  count,
  liked = false,
  className,
  style,
  label = "Like",
  showLabel = true,
}: LikeButtonProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [state, setState] = useState({ count, liked });
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (!user) {
      toast({
        title: "Sign in to like",
        message: "Likes are tied to your account, one per portfolio or project.",
        tone: "info",
      });
      return;
    }
    setBusy(true);
    try {
      const result = await likesApi.toggle(itemType, itemId, user.id);
      setState({ count: result.total, liked: result.liked });
      toast({
        title: result.liked ? "Like added" : "Like removed",
        message: result.liked
          ? "Your support is counted on the leaderboard."
          : "This item is no longer in your likes.",
        tone: result.liked ? "success" : "info",
      });
    } catch (error) {
      toast({
        title: "Could not update like",
        message: error instanceof Error ? error.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void toggle()}
      disabled={busy}
      aria-pressed={state.liked}
      aria-label={`${state.liked ? "Unlike" : label} (${state.count} likes)`}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 border border-line bg-paper px-2.5 text-[0.6875rem] font-semibold text-ink-soft transition hover:border-signal hover:text-signal disabled:opacity-60",
        state.liked && "border-signal/40 text-signal",
        className,
      )}
      style={
        state.liked
          ? { ...style, color: undefined, borderColor: undefined }
          : style
      }
    >
      <Heart size={13} fill={state.liked ? "currentColor" : "none"} />
      <span className="font-mono tabular-nums">{state.count}</span>
      {showLabel && <span className="hidden sm:inline">{state.liked ? "Liked" : label}</span>}
    </button>
  );
}
