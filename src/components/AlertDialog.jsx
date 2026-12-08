import { useEffect, useId, useRef } from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";

const variants = {
  info: {
    Icon: Info,
    iconClass: "bg-sage-100 text-sage-700",
  },
  success: {
    Icon: CircleCheck,
    iconClass: "bg-sage-200 text-evergreen",
  },
  warning: {
    Icon: TriangleAlert,
    iconClass: "bg-sage-200 text-evergreen",
  },
  error: {
    Icon: CircleAlert,
    iconClass: "bg-rose-100 text-danger",
  },
};

export default function AlertDialog({
  open,
  variant = "info",
  title,
  message,
  onClose,
  onConfirm,
  confirmLabel = "OK",
  cancelLabel = "Cancel",
  children,
  confirmDisabled = false,
  destructive = false,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const messageId = useId();
  const { Icon, iconClass } = variants[variant] ?? variants.info;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={message ? messageId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-11/12 max-w-sm rounded-3xl border border-sage-200 bg-band p-6 text-ink shadow-xl backdrop:bg-forest/50 [font-variant-ligatures:none]"
    >
      <div
        className={`grid size-11 place-items-center rounded-full ${iconClass}`}
      >
        <Icon size={23} aria-hidden="true" />
      </div>

      <h2 id={titleId} className="mt-4 text-xl font-bold">
        {title}
      </h2>

      {message && (
        <p id={messageId} className="mt-2 text-sm text-ink-soft">
          {message}
        </p>
      )}

      {children && <div className="mt-4">{children}</div>}

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        {onConfirm && (
          <button
            type="button"
            onClick={onClose}
            className={`min-h-11 rounded-xl px-4 font-bold text-sage-800 ${destructive ? "border border-sage-300 bg-band hover:bg-sage-100" : "bg-sage-100 hover:bg-sage-200"}`}
          >
            {cancelLabel}
          </button>
        )}

        <button
          type="button"
          onClick={onConfirm ?? onClose}
          disabled={confirmDisabled}
          className={`min-h-11 rounded-xl px-4 font-bold text-white disabled:opacity-50 ${destructive ? "bg-danger hover:brightness-90" : "bg-evergreen hover:bg-forest"}`}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
