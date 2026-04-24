import { Bell } from "lucide-react";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "../../features/notifications/hooks/useNotifications";

const formatNotificationTime = (value: string) => {
  const createdAt = new Date(value).getTime();
  const seconds = Math.max(Math.floor((Date.now() - createdAt) / 1000), 0);

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;

  return new Date(value).toLocaleDateString();
};

type NotificationsMenuProps = {
  open: boolean;
  onToggle: () => void;
};

export default function NotificationsMenu({
  open,
  onToggle,
}: NotificationsMenuProps) {
  const { data, isLoading, refetch } = useNotifications();
  const markAllRead = useMarkAllNotificationsRead();
  const markOneRead = useMarkNotificationRead();

  const notifications = data?.items ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  const handleToggle = () => {
    onToggle();
    void refetch();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition hover:scale-105 hover:shadow-md dark:border-slate-700 dark:bg-slate-800"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-[22rem] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Notifications
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {unreadCount} unread
              </p>
            </div>

            <button
              type="button"
              onClick={() => markAllRead.mutate()}
              disabled={!unreadCount || markAllRead.isPending}
              className="text-xs font-medium text-sky-600 transition hover:text-sky-700 disabled:cursor-not-allowed disabled:text-slate-400 dark:text-sky-400 dark:hover:text-sky-300"
            >
              Mark all read
            </button>
          </div>

          <div
            className="max-h-[26rem] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {isLoading ? (
              <div className="px-4 py-6 text-sm text-slate-500 dark:text-slate-400">
                Loading notifications...
              </div>
            ) : notifications.length ? (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`border-b border-slate-100 px-4 py-3 last:border-b-0 dark:border-slate-800 ${
                    notification.isRead
                      ? "bg-transparent"
                      : "bg-sky-50/70 dark:bg-sky-950/20"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {!notification.isRead && (
                          <span className="h-2 w-2 rounded-full bg-sky-500" />
                        )}
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {notification.title}
                        </p>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        {notification.message}
                      </p>
                      <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400">
                        {formatNotificationTime(notification.createdAt)}
                      </p>
                    </div>

                    {!notification.isRead && (
                      <button
                        type="button"
                        onClick={() => markOneRead.mutate(notification.id)}
                        className="shrink-0 text-[11px] font-medium text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No notifications yet.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
