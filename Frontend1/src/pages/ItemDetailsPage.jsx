import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { formatDistanceToNow, format } from "date-fns";
import toast from "react-hot-toast";
import {
  fetchItemById,
  deleteItem,
  fetchSimilarItems,
  clearError,
} from "../features/items/itemsSlice";
import { submitClaim } from "../features/claims/claimsSlice";
import Loader from "../components/UI/Loader";
import EmptyState from "../components/UI/EmptyState";
import ItemCard from "../components/Items/ItemCard";

const ItemDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentItem, loading, error, similarItems, similarItemsLoading } =
    useSelector((state) => state.items);
  const { user } = useSelector((state) => state.auth);
  const { loading: claimLoading } = useSelector((state) => state.claims);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimData, setClaimData] = useState({
    proofDescription: "",
    proofDocument: null,
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchItemById(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (!currentItem) return;

    const oppositeStatus = currentItem.status === "lost" ? "found" : "lost";
    const location = currentItem.location?.coordinates
      ? {
          lat: currentItem.location.coordinates[1],
          lng: currentItem.location.coordinates[0],
          radius: 10000,
        }
      : null;

    dispatch(
      fetchSimilarItems({
        category: currentItem.category?._id,
        status: oppositeStatus,
        location,
        limit: 4,
      }),
    );
  }, [currentItem, dispatch]);

  const handleClaimSubmit = async (e) => {
    e.preventDefault();

    if (!claimData.proofDescription.trim()) {
      toast.error("Please provide proof description");
      return;
    }

    try {
      await dispatch(
        submitClaim({
          claimData: {
            itemId: id,
            proofDescription: claimData.proofDescription,
          },
          proofDocument: claimData.proofDocument,
        }),
      ).unwrap();

      toast.success("Claim submitted successfully!");
      setShowClaimModal(false);
      setClaimData({ proofDescription: "", proofDocument: null });
    } catch (error) {
      toast.error("Failed to submit claim");
    }
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteItem(id)).unwrap();
      toast.success("Item deleted successfully");
      navigate("/");
    } catch (error) {
      toast.error("Failed to delete item");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setClaimData((prev) => ({ ...prev, proofDocument: file }));
    }
  };

  const nextImage = () => {
    if (currentItem?.images) {
      setCurrentImageIndex((prev) =>
        prev === currentItem.images.length - 1 ? 0 : prev + 1,
      );
    }
  };

  const prevImage = () => {
    if (currentItem?.images) {
      setCurrentImageIndex((prev) =>
        prev === 0 ? currentItem.images.length - 1 : prev - 1,
      );
    }
  };

  if (loading) {
    return <Loader text="Loading item details..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center transition-colors">
        <EmptyState
          title="Item not found"
          description="The item you're looking for doesn't exist or has been removed."
          action={
            <Link
              to="/"
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
            >
              Back to Home
            </Link>
          }
        />
      </div>
    );
  }

  if (!currentItem) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center transition-colors">
        <EmptyState
          title="Item not found"
          description="The item you're looking for doesn't exist or has been removed."
        />
      </div>
    );
  }

  const loggedInUserId = user?._id?.toString() || user?.id?.toString();
  const currentItemUserId = currentItem.user?._id?.toString() || currentItem.user?.toString();

  const canEdit =
    user &&
    currentItem &&
    (loggedInUserId === currentItemUserId || user.role === "admin");

  const canClaim =
    user &&
    currentItem &&
    currentItem.status === "found" &&
    loggedInUserId !== currentItemUserId;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-200">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 shadow-sm border-b border-gray-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back
            </button>
            {canEdit && (
              <div className="flex space-x-2">
                <Link
                  to={`/items/${id}/edit`}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
                >
                  Edit Item
                </Link>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors duration-200"
                >
                  Delete Item
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div
              className="relative bg-gray-200 dark:bg-slate-800 rounded-lg overflow-hidden"
              style={{ height: "400px" }}
            >
              {currentItem.images && currentItem.images.length > 0 ? (
                <>
                  <img
                    src={currentItem.images[currentImageIndex]}
                    alt={currentItem.title}
                    className="w-full h-full object-cover"
                  />
                  {currentItem.images.length > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-opacity"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 19l-7-7 7-7"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-opacity"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </button>
                    </>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-slate-500">
                  <svg
                    className="w-16 h-16"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {currentItem.images && currentItem.images.length > 1 && (
              <div className="flex space-x-2 overflow-x-auto">
                {currentItem.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 ${
                      index === currentImageIndex
                        ? "border-blue-500"
                        : "border-gray-300 dark:border-slate-700"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Item Details */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {currentItem.title}
                </h1>
                <span
                  className={`px-3 py-1 text-sm font-semibold rounded-full ${
                    currentItem.status === "lost"
                      ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                      : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                  }`}
                >
                  {currentItem.status.toUpperCase()}
                </span>
              </div>

              {currentItem.category && (
                <span className="inline-block bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 text-sm px-3 py-1 rounded-full mb-4">
                  {currentItem.category.name}
                </span>
              )}
            </div>

            <div className="prose max-w-none">
              <p className="text-gray-700 dark:text-slate-300 leading-relaxed">
                {currentItem.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-500 dark:text-slate-400">Posted by:</span>
                <p className="text-gray-900 dark:text-slate-200">{currentItem.user?.username || currentItem.user?.name || "Anonymous"}</p>
              </div>
              <div>
                <span className="font-medium text-gray-500 dark:text-slate-400">Date posted:</span>
                <p className="text-gray-900 dark:text-slate-200">
                  {format(new Date(currentItem.createdAt), "PPP")}
                </p>
                <p className="text-gray-500 dark:text-slate-400">
                  {formatDistanceToNow(new Date(currentItem.createdAt), {
                    addSuffix: true,
                  })}
                </p>
              </div>
              {currentItem.location && (
                <div className="col-span-2">
                  <span className="font-medium text-gray-500 dark:text-slate-400">Location:</span>
                  <p className="text-gray-900 dark:text-slate-200">
                    {currentItem.location.coordinates
                      ? `${currentItem.location.coordinates[1].toFixed(4)}, ${currentItem.location.coordinates[0].toFixed(4)}`
                      : "Location not specified"}
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-4">
              {canClaim && (
                <button
                  onClick={() => setShowClaimModal(true)}
                  className="flex-1 bg-green-600 text-white py-3 px-6 rounded-md hover:bg-green-700 transition-colors duration-200 font-medium"
                >
                  Claim This Item
                </button>
              )}
              <button
                onClick={() => {
                  const url = window.location.href;
                  navigator.clipboard.writeText(url);
                  toast.success("Link copied to clipboard!");
                }}
                className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 py-3 px-6 rounded-md hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors duration-200 font-medium"
              >
                Share
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Items */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Suggested Matches
              </h2>
              <p className="text-sm text-gray-500 dark:text-slate-400">
                Items with the same category and opposite status.
              </p>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 text-xs font-semibold">
              Auto-match suggestions
            </span>
          </div>

          {similarItemsLoading ? (
            <Loader text="Loading similar items..." />
          ) : similarItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarItems
                .filter((item) => item._id !== currentItem._id)
                .map((item) => (
                  <ItemCard key={item._id} item={item} />
                ))}
            </div>
          ) : (
            <div className="text-gray-500 dark:text-slate-400 text-sm">
              No similar items found right now. Check back later or adjust your
              search.
            </div>
          )}
        </div>
      </div>

      {/* Claim Modal */}
      {showClaimModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg max-w-md w-full p-6 border border-gray-200 dark:border-slate-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Claim This Item
            </h3>
            <form onSubmit={handleClaimSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                  Proof Description *
                </label>
                <textarea
                  value={claimData.proofDescription}
                  onChange={(e) =>
                    setClaimData((prev) => ({
                      ...prev,
                      proofDescription: e.target.value,
                    }))
                  }
                  placeholder="Describe how you can prove this item belongs to you..."
                  className="w-full bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  rows={4}
                  required
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                  Proof Document (Optional)
                </label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept="image/*,.pdf,.doc,.docx"
                  className="w-full bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                  Upload an image or document that proves ownership
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowClaimModal(false)}
                  className="flex-1 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 py-2 px-4 rounded-md hover:bg-gray-200 dark:hover:bg-slate-650 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={claimLoading}
                  className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-green-400 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {claimLoading ? "Submitting..." : "Submit Claim"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg max-w-md w-full p-6 border border-gray-200 dark:border-slate-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Delete Item
            </h3>
            <p className="text-gray-600 dark:text-slate-300 mb-6">
              Are you sure you want to delete this item? This action cannot be
              undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 py-2 px-4 rounded-md hover:bg-gray-200 dark:hover:bg-slate-650 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors duration-200"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemDetailsPage;
