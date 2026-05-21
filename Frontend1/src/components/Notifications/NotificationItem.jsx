import { formatDistanceToNow } from "date-fns";
import { Trash2, CheckCircle } from "lucide-react";

const NotificationItem = ({ notification, onMarkAsRead, onDelete }) => {
  const getNotificationColor = (type) => {
    switch (type) {
      case "Claim Update":
        return "bg-blue-50/50 dark:bg-blue-950/10 border-l-4 border-blue-500";
      case "Item Match":
        return "bg-green-50/50 dark:bg-green-950/10 border-l-4 border-green-500";
      case "System":
        return "bg-gray-50/50 dark:bg-slate-900/40 border-l-4 border-gray-500";
      default:
        return "bg-gray-50/50 dark:bg-slate-900/40 border-l-4 border-gray-500";
    }
  };

  return (
    <div
      className={`p-4 border-b border-gray-100 dark:border-slate-700 last:border-b-0 ${getNotificationColor(notification.type)} transition hover:bg-opacity-80 cursor-pointer`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium text-gray-800 dark:text-white">{notification.title}</h4>
            {!notification.isRead && (
              <span className="inline-block w-2 h-2 bg-blue-600 rounded-full"></span>
            )}
          </div>
          <p className="text-sm text-gray-600 dark:text-slate-300 line-clamp-2">
            {notification.message}
          </p>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            {formatDistanceToNow(new Date(notification.createdAt), {
              addSuffix: true,
            })}
          </p>
        </div>

        <div className="flex gap-2">
          {!notification.isRead && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMarkAsRead();
              }}
              className="p-1 text-gray-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
              title="Mark as read"
            >
              <CheckCircle className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1 text-gray-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition"
            title="Delete notification"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationItem;
