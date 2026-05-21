import { Link, Navigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import Card from "../../components/UI/Card";
import Button from "../../components/UI/Button";
import Loader from "../../components/UI/Loader";
import { fetchItems, resetItems } from "../../features/items/itemsSlice";
import { fetchMyClaims } from "../../features/claims/claimsSlice";
import { fetchNotifications } from "../../features/notifications/notificationsSlice";
import {
  Package,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
} from "lucide-react";

const Dashboard = () => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { items, loading: itemsLoading } = useSelector((state) => state.items);
  const { myClaims = [] } = useSelector((state) => state.claims);
  const { notifications = [] } = useSelector((state) => state.notifications);
  const dispatch = useDispatch();
  const [myItems, setMyItems] = useState([]);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(resetItems());
      dispatch(fetchItems({ page: 1, limit: 1000 }));
      dispatch(fetchMyClaims());
      dispatch(fetchNotifications());
    }
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    if (items && user) {
      const loggedInUserId = user?._id?.toString() || user?.id?.toString();

      const filtered = items.filter((item) => {
        // ✅ KEY FIX: item.user is an object after populate, or null for old items
        // Handle all cases: populated object, plain string ID, or null
        if (!item.user) return false;
        const itemUserId =
          item.user?._id?.toString() ||
          item.user?.id?.toString() ||
          item.user?.toString();
        if (!itemUserId || !loggedInUserId) return false;
        return itemUserId === loggedInUserId;
      });

      setMyItems(filtered);
    }
  }, [items, user]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (itemsLoading) {
    return <Loader />;
  }

  const lostItemsCount = myItems.filter(
    (item) => item.status?.toLowerCase() === "lost"
  ).length;

  const foundItemsCount = myItems.filter(
    (item) => item.status?.toLowerCase() === "found"
  ).length;

  const pendingClaimsCount = myClaims.filter(
    (claim) => claim.status?.toLowerCase() === "pending"
  ).length;

  const unreadNotifications = notifications.filter(
    (notif) => !notif.isRead
  ).length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 py-8 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user?.username}!
          </h1>
          <p className="mt-2 text-gray-600 dark:text-slate-400">
            Here's an overview of your Lost & Found activities
          </p>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700 p-6 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-slate-400 text-sm font-medium">Lost Items</p>
                <p className="text-3xl font-bold text-red-600 dark:text-red-400 mt-2">{lostItemsCount}</p>
              </div>
              <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700 p-6 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-slate-400 text-sm font-medium">Found Items</p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">{foundItemsCount}</p>
              </div>
              <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full">
                <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700 p-6 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-slate-400 text-sm font-medium">Pending Claims</p>
                <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mt-2">{pendingClaimsCount}</p>
              </div>
              <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-full">
                <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700 p-6 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-slate-400 text-sm font-medium">Unread Notifications</p>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-2">{unreadNotifications}</p>
              </div>
              <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full">
                <Package className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <div className="flex items-center gap-3 mb-4">
              <Package className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Post New Item</h3>
            </div>
            <p className="text-gray-600 dark:text-slate-400 mb-4">Report a lost or found item in the system</p>
            <Button as={Link} to="/items/create" className="bg-blue-600 hover:bg-blue-700 text-white">
              Post Item
            </Button>
          </Card>

          <Card>
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">My Claims</h3>
            </div>
            <p className="text-gray-600 dark:text-slate-400 mb-4">Track claims you've submitted on other items</p>
            <Button as={Link} to="/claims/my" className="bg-purple-600 hover:bg-purple-700 text-white">
              View Claims
            </Button>
          </Card>

          <Card>
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h3>
            </div>
            <p className="text-gray-600 dark:text-slate-400 mb-4">Check updates and system notifications</p>
            <Button as={Link} to="/notifications" className="bg-orange-600 hover:bg-orange-700 text-white">
              View All
            </Button>
          </Card>
        </div>

        {/* Recent Items Section */}
        {myItems.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Your Recent Items</h2>
              <Link to="/" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myItems.slice(0, 3).map((item) => (
                <Card key={item._id}>
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 dark:text-slate-100 line-clamp-1">{item.title}</h3>
                    <span className={`text-xs font-medium px-2 py-1 rounded ${
                      item.status?.toLowerCase() === "lost"
                        ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                        : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                    }`}>
                      {item.status?.charAt(0).toUpperCase() + item.status?.slice(1).toLowerCase()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-slate-400 line-clamp-2 mb-4">{item.description}</p>
                  <Link to={`/items/${item._id}`} className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm">
                    View Details →
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Recent Claims Section */}
        {myClaims.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Your Recent Claims</h2>
              <Link to="/claims/my" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                View All →
              </Link>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden">
              {myClaims.slice(0, 3).map((claim) => (
                <div key={claim._id} className="border-b border-gray-200 dark:border-slate-700 last:border-b-0 p-4 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-slate-100">{claim.item?.title || "Item"}</p>
                      <p className="text-sm text-gray-600 dark:text-slate-400">{claim.proofDescription}</p>
                    </div>
                    <span className={`text-xs font-medium px-3 py-1 rounded ${
                      claim.status?.toLowerCase() === "approved"
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : claim.status?.toLowerCase() === "rejected"
                        ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                        : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                    }`}>
                      {claim.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Help Section */}
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Need Help?</h2>
          <p className="text-gray-700 dark:text-slate-300 mb-4">
            Check out our guide on how to report and claim lost items, or contact our support team for assistance.
          </p>
          <div className="flex gap-4">
            <a href="/" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm">
              Browse Items →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
