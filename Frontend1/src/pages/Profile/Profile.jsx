import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { getCurrentUser, logout } from "../../features/auth/authSlice";
import Button from "../../components/UI/Button";
import Card from "../../components/UI/Card";
import Loading from "../../components/UI/Loading";

const Profile = () => {
  const dispatch = useDispatch();
  const { user, isLoading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!user) {
      dispatch(getCurrentUser());
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const memberSince = useMemo(() => {
    const date = user?.createdAt ? new Date(user.createdAt) : new Date();
    return date.toLocaleDateString();
  }, [user]);

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Logged out successfully");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center transition-colors duration-200">
        <Card>
          <p className="text-center text-gray-600 dark:text-slate-450">
            Unable to load profile. Please try again.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-md mx-auto">
        <Card title="Profile">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-400">
                Name
              </label>
              <p className="mt-1 text-sm text-gray-900 dark:text-white font-medium">{user.username}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-400">
                Email
              </label>
              <p className="mt-1 text-sm text-gray-900 dark:text-white font-medium">{user.email}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-400">
                Role
              </label>
              <span
                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  user.role === "admin"
                    ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                    : "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                }`}
              >
                {user.role}
              </span>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-400">
                Member Since
              </label>
              <p className="mt-1 text-sm text-gray-900 dark:text-white font-medium">{memberSince}</p>
            </div>
          </div>

          <div className="mt-6">
            <Button onClick={handleLogout} variant="danger" className="w-full">
              Logout
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
