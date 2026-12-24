import { useEffect, useId } from "react";
import { MdClose } from "react-icons/md";

const Modal = ({ children, isOpen, onClose, title }) => {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center items-center w-full h-full overflow-y-auto overflow-x-hidden bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div className="relative w-full max-w-2xl max-h-full">
        <div className="relative bg-[var(--surface-card)] text-[var(--text-main)] rounded-2xl shadow-2xl border border-[var(--border-default)]">
          <div className="flex items-center justify-between p-4 md:p-5 border-b border-[var(--border-default)] rounded-t-2xl">
            <h3
              id={titleId}
              className="text-lg font-semibold text-[var(--text-main)]"
            >
              {title}
            </h3>

            <button
              type="button"
              aria-label="Close modal"
              className="text-[var(--text-muted)] bg-transparent hover:bg-[var(--surface-subtle)] hover:text-[var(--text-main)] rounded-lg text-sm w-8 h-8 inline-flex justify-center items-center cursor-pointer transition-colors"
              onClick={onClose}
            >
              <MdClose className="text-lg" />
            </button>
          </div>

          <div className="p-4 md:p-5 space-y-4">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
