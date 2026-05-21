import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { CheckCircle, XCircle, Clock } from "lucide-react";

const ClaimCard = ({ claim, onApprove, onReject, isOwner = false }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case "Approved":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-450";
      case "Rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "Pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-450";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-slate-700 dark:text-slate-300";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Approved":
        return <CheckCircle className="w-4 h-4" />;
      case "Rejected":
        return <XCircle className="w-4 h-4" />;
      case "Pending":
        return <Clock className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-800 dark:text-white">
            {claim.item?.title || "Item"}
          </h3>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            by {claim.claimant?.username || claim.claimant?.name || "Unknown"}
          </p>
        </div>
        <span
          className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(claim.status)}`}
        >
          {getStatusIcon(claim.status)}
          {claim.status}
        </span>
      </div>

      <div className="mb-3">
        <p className="text-sm text-gray-600 dark:text-slate-300 line-clamp-2">
          {claim.proofDescription}
        </p>
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-slate-400 mb-3">
        <span>
          Submitted{" "}
          {formatDistanceToNow(new Date(claim.createdAt), { addSuffix: true })}
        </span>
        {claim.proofDocument && (
          <a
            href={claim.proofDocument}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
          >
            View Document
          </a>
        )}
      </div>

      {isOwner && claim.status === "Pending" && (
        <div className="flex gap-2 pt-3 border-t border-gray-200 dark:border-slate-700">
          <button
            onClick={() => onApprove(claim._id)}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-3 rounded text-sm font-medium transition"
          >
            Approve
          </button>
          <button
            onClick={() => onReject(claim._id)}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-3 rounded text-sm font-medium transition"
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );
};

export default ClaimCard;
