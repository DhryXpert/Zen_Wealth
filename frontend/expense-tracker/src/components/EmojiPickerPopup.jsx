import { lazy, Suspense, useState } from "react";
import { LuImage, LuX } from "react-icons/lu";
import { useTheme } from "../context/ThemeContextObject";

const EmojiPicker = lazy(() => import("emoji-picker-react"));

const EmojiPickerPopup = ({ icon, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { theme } = useTheme();

  const isImageUrl = typeof icon === "string" && icon.startsWith("http");

  return (
    <div className="flex flex-col items-start gap-4 mb-6">
      <button
        type="button"
        className="flex items-center gap-4 cursor-pointer group"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <div className="w-12 h-12 flex items-center justify-center text-2xl bg-purple-50 dark:bg-violet-500/15 text-primary rounded-xl border border-purple-200 dark:border-violet-500/30 group-hover:scale-105 transition-transform">
          {icon ? (
            isImageUrl ? (
              <img src={icon} alt="Selected icon" className="w-8 h-8 object-contain" />
            ) : (
              <span>{icon}</span>
            )
          ) : (
            <LuImage />
          )}
        </div>

        <span className="text-sm font-medium text-[var(--text-secondary)]">
          {icon ? "Change Icon" : "Pick Icon"}
        </span>
      </button>

      {isOpen && (
        <div className="relative z-20">
          <button
            type="button"
            aria-label="Close emoji picker"
            className="w-7 h-7 flex items-center justify-center bg-[var(--surface-card)] text-[var(--text-main)] border border-[var(--border-default)] rounded-full absolute -top-2 -right-2 z-10 cursor-pointer shadow-sm hover:bg-[var(--surface-subtle)]"
            onClick={() => setIsOpen(false)}
          >
            <LuX size={14} />
          </button>

          <Suspense
            fallback={
              <div className="w-[320px] h-[350px] rounded-xl border border-[var(--border-default)] bg-[var(--surface-muted)] flex items-center justify-center text-xs text-[var(--text-muted)]">
                Loading emojis...
              </div>
            }
          >
            <EmojiPicker
              open={isOpen}
              theme={theme === "dark" ? "dark" : "light"}
              onEmojiClick={(emojiData) => {
                onSelect(emojiData?.emoji || "");
                setIsOpen(false);
              }}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
};

export default EmojiPickerPopup;
