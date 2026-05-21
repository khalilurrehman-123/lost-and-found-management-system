import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { submitClaim } from "../../features/claims/claimsSlice";
import toast from "react-hot-toast";
import { X, Upload } from "lucide-react";

const ClaimModal = ({ itemId, itemTitle, onClose, onSuccess }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.claims);
  const [formData, setFormData] = useState({
    proofDescription: "",
  });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      setFile(selectedFile);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.proofDescription.trim()) {
      newErrors.proofDescription = "Proof description is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const claimData = {
      itemId,
      proofDescription: formData.proofDescription,
    };

    dispatch(submitClaim({ claimData, proofDocument: file })).then((result) => {
      if (result.payload) {
        toast.success("Claim submitted successfully!");
        onClose();
        if (onSuccess) {
          onSuccess();
        }
      } else {
        toast.error(result.payload?.message || "Failed to submit claim");
      }
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg max-w-md w-full border border-gray-200 dark:border-slate-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Claim Item</h2>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <p className="text-sm text-gray-600 dark:text-slate-300 mb-4">
            Claiming: <strong className="text-gray-950 dark:text-white">{itemTitle}</strong>
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Proof Description */}
            <div>
              <label
                htmlFor="proofDescription"
                className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2"
              >
                Proof Description *
              </label>
              <textarea
                id="proofDescription"
                name="proofDescription"
                value={formData.proofDescription}
                onChange={handleChange}
                placeholder="Describe how you own this item or why you're claiming it..."
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows="4"
              />
              {errors.proofDescription && (
                <p className="mt-1 text-sm text-red-650 dark:text-red-400">
                  {errors.proofDescription}
                </p>
              )}
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                Proof Document (Optional)
              </label>
              <div className="border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-lg p-4 text-center cursor-pointer hover:border-blue-500 transition bg-transparent dark:bg-slate-900/10">
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                  accept="image/*,.pdf"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <Upload className="w-8 h-8 text-gray-400 dark:text-slate-500 mb-2" />
                  <span className="text-sm text-gray-600 dark:text-slate-300">
                    {file ? file.name : "Click to upload or drag and drop"}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-slate-450">
                    PDF, PNG, JPG or GIF (max. 5MB)
                  </span>
                </label>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition font-medium"
              >
                {loading ? "Submitting..." : "Submit Claim"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ClaimModal;
