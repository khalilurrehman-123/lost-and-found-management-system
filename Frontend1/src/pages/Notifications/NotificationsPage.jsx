import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchNotifications,
  markAsRead,
  deleteNotificationAsync,
} from "../../features/notifications/notificationsSlice";
import NotificationItem from "../../components/Notifications/NotificationItem";
import Loader from "../../components/UI/Loader";
import EmptyState from "../../components/UI/EmptyState";
import toast from "react-hot-toast";
import { Trash2, CheckCircle } from "lucide-react";

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const { notifications, loading, error } = useSelector(
    (state) => state.notifications,
  );

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleMarkAsRead = (notificationId) => {
    dispatch(markAsRead(notificationId));
  };

  const handleDelete = (notificationId) => {
    dispatch(deleteNotificationAsync(notificationId));
  };

  const handleMarkAllAsRead = () => {
    const unreadNotifications = notifications.filter((n) => !n.isRead);
    unreadNotifications.forEach((notification) => {
      dispatch(markAsRead(notification._id));
    });
    toast.success("Marked all as read");
  };

  const handleDeleteAll = () => {
    if (window.confirm("Are you sure you want to delete all notifications?")) {
      notifications.forEach((notification) => {
        dispatch(deleteNotificationAsync(notification._id));
      });
      toast.success("All notifications deleted");
    }
  };

  if (loading) return <Loader />;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Notifications
          </h1>
          <p className="text-gray-600 dark:text-slate-400">
            {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
          </p>
        </div>
        {notifications.length > 0 && (
          <div className="flex gap-2">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm"
              >
                <CheckCircle className="w-4 h-4" />
                Mark All Read
              </button>
            )}
            <button
              onClick={handleDeleteAll}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium text-sm"
            >
              <Trash2 className="w-4 h-4" />
              Delete All
            </button>
          </div>
        )}
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <EmptyState
          title="No Notifications"
          description="You're all caught up! Check back later for new updates."
          actionText="Back to Home"
          actionHref="/"
        />
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md border border-gray-200 dark:border-slate-700 overflow-hidden">
          {notifications.map((notification) => (
            <div
              key={notification._id}
              className={`border-b border-gray-200 dark:border-slate-700 last:border-b-0 ${
                !notification.isRead ? "bg-blue-50/50 dark:bg-blue-950/20" : "bg-white dark:bg-slate-800"
              }`}
            >
              <NotificationItem
                notification={notification}
                onMarkAsRead={() => handleMarkAsRead(notification._id)}
                onDelete={() => handleDelete(notification._id)}
              />
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      {notifications.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4 border border-blue-200 dark:border-blue-900/30">
            <p className="text-sm text-gray-600 dark:text-slate-400 font-medium">Total</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {notifications.length}
            </p>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-950/20 rounded-lg p-4 border border-yellow-200 dark:border-yellow-900/30">
            <p className="text-sm text-gray-600 dark:text-slate-400 font-medium">Unread</p>
            <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{unreadCount}</p>
          </div>
          <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 border border-green-200 dark:border-green-900/30">
            <p className="text-sm text-gray-600 dark:text-slate-400 font-medium">Read</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {notifications.length - unreadCount}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
