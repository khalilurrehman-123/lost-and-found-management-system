import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyClaims, deleteClaim } from "../../features/claims/claimsSlice";
import ClaimCard from "../../components/Claims/ClaimCard";
import Loader from "../../components/UI/Loader";
import EmptyState from "../../components/UI/EmptyState";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";

const MyClaimsPage = () => {
  const dispatch = useDispatch();
  const { myClaims, loading, error } = useSelector((state) => state.claims);
  const [filterStatus, setFilterStatus] = useState("All");

  useEffect(() => {
    dispatch(fetchMyClaims());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleDeleteClaim = (claimId) => {
    if (window.confirm("Are you sure you want to delete this claim?")) {
      dispatch(deleteClaim(claimId)).then((result) => {
        if (result.payload) {
          toast.success("Claim deleted successfully");
        } else {
          toast.error("Failed to delete claim");
        }
      });
    }
  };

  const filteredClaims =
    filterStatus === "All"
      ? myClaims
      : myClaims.filter((claim) => claim.status === filterStatus);

  if (loading) return <Loader />;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Claims</h1>
        <p className="text-gray-600 dark:text-slate-400">
          Track and manage the items you've claimed
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {["All", "Pending", "Approved", "Rejected"].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition ${
              filterStatus === status
                ? "bg-blue-600 text-white"
                : "bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700"
            }`}
          >
            {status}
            {status !== "All" && (
              <span className="ml-2 text-sm opacity-90">
                ({myClaims.filter((c) => c.status === status).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Claims List */}
      {filteredClaims.length === 0 ? (
        <EmptyState
          title="No Claims"
          description="You haven't submitted any claims yet"
          actionText="Find Items"
          actionHref="/"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClaims.map((claim) => (
            <div key={claim._id} className="relative">
              <ClaimCard claim={claim} isOwner={false} />
              {claim.status === "Pending" && (
                <button
                  onClick={() => handleDeleteClaim(claim._id)}
                  className="absolute top-4 right-4 p-2 bg-red-100 dark:bg-red-950/40 hover:bg-red-200 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 rounded-full transition"
                  title="Delete claim"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      {myClaims.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
          <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4 border border-blue-200 dark:border-blue-900/30">
            <p className="text-sm text-gray-600 dark:text-slate-400 font-medium">Total Claims</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {myClaims.length}
            </p>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-950/20 rounded-lg p-4 border border-yellow-200 dark:border-yellow-900/30">
            <p className="text-sm text-gray-600 dark:text-slate-400 font-medium">Pending</p>
            <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {myClaims.filter((c) => c.status === "Pending").length}
            </p>
          </div>
          <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 border border-green-200 dark:border-green-900/30">
            <p className="text-sm text-gray-600 dark:text-slate-400 font-medium">Approved</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {myClaims.filter((c) => c.status === "Approved").length}
            </p>
          </div>
          <div className="bg-red-50 dark:bg-red-950/20 rounded-lg p-4 border border-red-200 dark:border-red-900/30">
            <p className="text-sm text-gray-600 dark:text-slate-400 font-medium">Rejected</p>
            <p className="text-2xl font-bold text-red-650 dark:text-red-400">
              {myClaims.filter((c) => c.status === "Rejected").length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyClaimsPage;
