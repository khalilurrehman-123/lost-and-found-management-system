import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { createItem } from "../features/items/itemsSlice";
import { fetchCategories } from "../features/categories/categoriesSlice";
import { MapPin, Upload, X, ImagePlus, ArrowLeft } from "lucide-react";

const CreateItemPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.items);
  const { categories } = useSelector((state) => state.categories);
  const { user } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "lost",
    category: "",
    location: null,
  });
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [useLocation, setUseLocation] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    dispatch(fetchCategories());
  }, [user, navigate, dispatch]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 5) {
      toast.error("You can upload a maximum of 5 images");
      return;
    }
    setImages((prev) => [...prev, ...files]);
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeImage = (index) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      toast.loading("Getting your location...", { id: "location" });
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setFormData((prev) => ({
            ...prev,
            location: { lat: latitude, lng: longitude },
          }));
          setUseLocation(true);
          toast.success("Location set successfully!", { id: "location" });
        },
        (error) => {
          toast.error("Unable to get your location.", { id: "location" });
        }
      );
    } else {
      toast.error("Geolocation is not supported by this browser.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (images.length === 0) {
      toast.error("Please upload at least one image");
      return;
    }
    try {
      const itemData = {
        ...formData,
        location:
          useLocation && formData.location
            ? {
                type: "Point",
                coordinates: [formData.location.lng, formData.location.lat],
              }
            : undefined,
      };
      await dispatch(createItem({ itemData, images })).unwrap();
      toast.success("Item created successfully!");
      navigate("/");
    } catch (error) {
      toast.error(error || "Failed to create item");
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#f5f7fb] dark:bg-slate-900 py-8 px-4 transition-colors duration-200">
      <div className="max-w-5xl mx-auto">

        {/* Top Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="w-11 h-11 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 transition"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700 dark:text-slate-200" />
            </button>

            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Create Item
              </h1>
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                Submit lost or found item details
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate(-1)}
            className="hidden sm:block px-5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-500 dark:hover:text-red-400 transition"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">

          {/* LEFT SIDE */}
          <div className="lg:col-span-2 space-y-6">

            {/* Status */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-5">
                Item Status
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">

                {/* Lost */}
                <label
                  className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                    formData.status === "lost"
                      ? "border-red-500 bg-red-50 dark:bg-red-950/20"
                      : "border-gray-200 dark:border-slate-700 hover:border-red-300 dark:hover:border-red-900/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="status"
                    value="lost"
                    checked={formData.status === "lost"}
                    onChange={handleInputChange}
                    className="hidden"
                  />

                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center text-2xl shadow-sm border border-gray-100 dark:border-slate-700">
                      😢
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-slate-200">
                        Lost Item
                      </h3>

                      <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                        Report an item you lost
                      </p>
                    </div>
                  </div>
                </label>

                {/* Found */}
                <label
                  className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                    formData.status === "found"
                      ? "border-green-500 bg-green-50 dark:bg-green-950/20"
                      : "border-gray-200 dark:border-slate-700 hover:border-green-300 dark:hover:border-green-900/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="status"
                    value="found"
                    checked={formData.status === "found"}
                    onChange={handleInputChange}
                    className="hidden"
                  />

                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center text-2xl shadow-sm border border-gray-100 dark:border-slate-700">
                      🎉
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-slate-200">
                        Found Item
                      </h3>

                      <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                        Help return an item to owner
                      </p>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Item Details */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700 space-y-5">

              <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                Item Details
              </h2>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                  Item Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Black Wallet"
                  className="w-full h-14 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm text-gray-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                  Description
                </label>

                <textarea
                  rows={5}
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your item..."
                  className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-4 text-sm text-gray-900 dark:text-slate-100 outline-none resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                  Category
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full h-14 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm text-gray-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                >
                  <option value="" className="bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100">Choose Category</option>

                  {categories.map((category) => (
                    <option key={category._id} value={category._id} className="bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100">
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Images */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700">

              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Upload Images
                  </h2>

                  <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                    Maximum 5 images
                  </p>
                </div>

                <div className="text-sm font-medium text-blue-600 dark:text-blue-450">
                  {images.length}/5
                </div>
              </div>

              {/* Upload Box */}
              <label className="block cursor-pointer">
                <div className="border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-2xl p-10 text-center hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition">

                  <div className="w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/30 mx-auto flex items-center justify-center mb-4">
                    <ImagePlus className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                  </div>

                  <h3 className="font-semibold text-gray-700 dark:text-slate-300">
                    Upload Images
                  </h3>

                  <p className="text-sm text-gray-500 dark:text-slate-400 mt-2">
                    Drag & drop or click to browse
                  </p>
                </div>

                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {/* Preview */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6">

                  {imagePreviews.map((preview, index) => (
                    <div
                      key={index}
                      className="relative rounded-2xl overflow-hidden border border-gray-200 dark:border-slate-700 group"
                    >
                      <img
                        src={preview}
                        alt=""
                        className="w-full h-40 object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      {index === 0 && (
                        <span className="absolute bottom-3 left-3 bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                          Main
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="space-y-6">

            {/* Location Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700">

              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Location
                  </h2>

                  <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                    Add your location
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setUseLocation(!useLocation)}
                  className={`w-14 h-7 rounded-full transition relative ${
                    useLocation ? "bg-blue-600" : "bg-gray-300 dark:bg-slate-700"
                  }`}
                >
                  <div
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white transition ${
                      useLocation ? "left-8" : "left-1"
                    }`}
                  />
                </button>
              </div>

              {useLocation && (
                <div className="space-y-4">

                  <button
                    type="button"
                    onClick={getCurrentLocation}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white h-12 rounded-xl font-medium transition"
                  >
                    <MapPin className="w-4 h-4" />
                    Use Current Location
                  </button>

                  {formData.location && (
                    <div className="rounded-xl bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 p-4">
                      <p className="text-sm font-medium text-green-700 dark:text-green-400">
                        Location Added
                      </p>

                      <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                        {formData.location.lat.toFixed(4)},{" "}
                        {formData.location.lng.toFixed(4)}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Submit Card */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 dark:from-blue-700 dark:to-indigo-900 rounded-2xl p-6 text-white shadow-xl">

              <h2 className="text-xl font-bold">
                Ready to Post?
              </h2>

              <p className="text-sm text-blue-100 dark:text-blue-200 mt-2 leading-relaxed">
                Double check your details before submitting your item.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 h-14 rounded-xl bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-450 font-semibold hover:bg-gray-100 dark:hover:bg-slate-800 transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />

                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8z"
                      />
                    </svg>

                    Posting...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    Post Item
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateItemPage;