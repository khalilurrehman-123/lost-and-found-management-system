import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchClaimsForItem,
  approveClaim,
  rejectClaim,
} from "../../features/claims/claimsSlice";
import { fetchItemById } from "../../features/items/itemsSlice";
import ClaimCard from "../../components/Claims/ClaimCard";
import Loader from "../../components/UI/Loader";
import EmptyState from "../../components/UI/EmptyState";
import toast from "react-hot-toast";
import { ChevronLeft } from "lucide-react";

const ItemClaimsPage = () => {
  const { itemId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentItem, loading: itemLoading } = useSelector(
    (state) => state.items,
  );
  const { itemClaims, loading, error } = useSelector((state) => state.claims);
  const { user } = useSelector((state) => state.auth);
  const [approvalModal, setApprovalModal] = useState(null);
  const [modalNotes, setModalNotes] = useState("");

  useEffect(() => {
    dispatch(fetchItemById(itemId));
    dispatch(fetchClaimsForItem(itemId));
  }, [itemId, dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleApprove = (claimId) => {
    setModalNotes("");
    setApprovalModal({ claimId, type: "approve" });
  };

  const handleReject = (claimId) => {
    setModalNotes("");
    setApprovalModal({ claimId, type: "reject" });
  };

  const confirmApproval = () => {
    if (approvalModal.type === "approve") {
      dispatch(
        approveClaim({ claimId: approvalModal.claimId, adminNotes: modalNotes }),
      ).then((result) => {
        if (result.payload) {
          toast.success("Claim approved successfully");
          setApprovalModal(null);
          setModalNotes("");
        }
      });
    } else {
      dispatch(
        rejectClaim({ claimId: approvalModal.claimId, rejectionReason: modalNotes }),
      ).then((result) => {
        if (result.payload) {
          toast.success("Claim rejected successfully");
          setApprovalModal(null);
          setModalNotes("");
        }
      });
    }
  };

  if (loading || itemLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center transition-colors duration-200">
        <Loader />
      </div>
    );
  }

  const currentItemUserId = currentItem?.user?._id?.toString() || currentItem?.user?.toString();
  const loggedInUserId = user?._id?.toString() || user?.id?.toString();

  if (currentItem && user && currentItemUserId !== loggedInUserId) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg p-6 text-center">
          <h2 className="text-xl font-bold text-red-800 dark:text-red-400 mb-2">Access Denied</h2>
          <p className="text-red-600 dark:text-red-300 mb-4">
            Only the item owner can view claims
          </p>
          <button
            onClick={() => navigate(-1)}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition duration-200"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 mb-4 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Claims for {currentItem?.title}
        </h1>
        <p className="text-gray-600 dark:text-slate-400">
          Manage claims submitted by users for your lost/found item
        </p>
      </div>

      {/* Stats */}
      {itemClaims.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 border border-blue-200 dark:border-blue-900/50">
            <p className="text-sm text-gray-600 dark:text-slate-400">Total Claims</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {itemClaims.length}
            </p>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-950/30 rounded-lg p-4 border border-yellow-200 dark:border-yellow-900/50">
            <p className="text-sm text-gray-600 dark:text-slate-400">Pending</p>
            <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-450">
              {itemClaims.filter((c) => c.status === "Pending").length}
            </p>
          </div>
          <div className="bg-green-50 dark:bg-green-950/30 rounded-lg p-4 border border-green-200 dark:border-green-900/50">
            <p className="text-sm text-gray-600 dark:text-slate-400">Approved</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {itemClaims.filter((c) => c.status === "Approved").length}
            </p>
          </div>
          <div className="bg-red-50 dark:bg-red-950/30 rounded-lg p-4 border border-red-200 dark:border-red-900/50">
            <p className="text-sm text-gray-600 dark:text-slate-400">Rejected</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
              {itemClaims.filter((c) => c.status === "Rejected").length}
            </p>
          </div>
        </div>
      )}

      {/* Claims List */}
      {itemClaims.length === 0 ? (
        <EmptyState
          title="No Claims"
          description="No one has claimed this item yet"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {itemClaims.map((claim) => (
            <ClaimCard
              key={claim._id}
              claim={claim}
              onApprove={handleApprove}
              onReject={handleReject}
              isOwner={true}
            />
          ))}
        </div>
      )}

      {/* Approval Modal */}
      {approvalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {approvalModal.type === "approve" ? "Approve Claim" : "Reject Claim"}
            </h2>
            <p className="text-gray-600 dark:text-slate-350 mb-4">
              {approvalModal.type === "approve"
                ? "Add any notes or comments for the claimant:"
                : "Provide a reason for rejection:"}
            </p>
            <textarea
              value={modalNotes}
              onChange={(e) => setModalNotes(e.target.value)}
              placeholder="Optional notes..."
              className="w-full bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows="4"
            />
            <div className="flex gap-2 mt-6">
              <button
                onClick={() => {
                  setApprovalModal(null);
                  setModalNotes("");
                }}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmApproval}
                className={`flex-1 px-4 py-2 text-white rounded-lg transition ${
                  approvalModal.type === "approve"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {approvalModal.type === "approve" ? "Approve" : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemClaimsPage;