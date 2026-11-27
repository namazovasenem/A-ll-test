import { Bell, CheckCheck, ArrowRight, X } from "lucide-react";
import { AppNotification } from "../types";

interface NotificationDrawerProps {
  isOpen: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onSelectNotification: (notif: AppNotification) => void;
}

export function NotificationDrawer({
  isOpen,
  notifications,
  onClose,
  onMarkAllRead,
  onSelectNotification,
}: NotificationDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-on-surface/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Bildirişlər"
    >
      <div className="w-full max-w-md bg-surface-lowest h-full shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-surface-high flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-primary-container" />
            <h2 className="font-display text-lg font-bold text-on-surface">Bildirişlər</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-secondary hover:bg-surface-low hover:text-on-surface transition-colors min-h-[36px]"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Oxunmuş et</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Bağla"
              className="w-10 h-10 rounded-full flex items-center justify-center text-secondary hover:bg-surface-low hover:text-on-surface transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="py-12 text-center text-secondary text-sm">
              Hazırda yeni bildiriş yoxdur.
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-4 rounded-xl border transition-colors ${
                  notif.read
                    ? "bg-surface-low/60 border-surface-high/60"
                    : "bg-surface-lowest border-primary-container/35 shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-sm text-on-surface">{notif.title}</span>
                  <span className="text-xs text-secondary whitespace-nowrap">
                    {notif.timeLabel}
                  </span>
                </div>
                <p className="text-sm text-secondary leading-relaxed">{notif.body}</p>
                {notif.targetTestId && (
                  <button
                    type="button"
                    onClick={() => onSelectNotification(notif)}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-container hover:text-primary transition-colors min-h-[32px]"
                  >
                    <span>Testə keç</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
