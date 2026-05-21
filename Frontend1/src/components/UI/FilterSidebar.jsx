import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setFilters, clearFilters } from "../../features/items/itemsSlice";
import { fetchCategories } from "../../features/categories/categoriesSlice";

const FilterSidebar = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { categories, loading: categoriesLoading } = useSelector(
    (state) => state.categories,
  );
  const { filters } = useSelector((state) => state.items);

  const [localFilters, setLocalFilters] = useState(filters);

  useEffect(() => {
    if (categories.length === 0 && !categoriesLoading) {
      dispatch(fetchCategories());
    }
  }, [dispatch, categories.length, categoriesLoading]);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
  };

  const handleApplyFilters = () => {
    dispatch(setFilters(localFilters));
    onClose();
  };

  const handleClearAll = () => {
    const clearedFilters = {
      search: filters.search, // Keep search
      category: "",
      status: "",
      dateFrom: "",
      dateTo: "",
      location: null,
      radius: 5000,
    };
    setLocalFilters(clearedFilters);
    dispatch(clearFilters());
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          handleFilterChange("location", { lat: latitude, lng: longitude });
        },
        (error) => {
          console.error("Error getting location:", error);
          alert(
            "Unable to get your location. Please check your browser settings.",
          );
        },
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-65 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-white dark:bg-slate-800 shadow-xl transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        } lg:relative lg:translate-x-0 lg:shadow-none lg:w-80`}
      >
        <div className="flex flex-col h-full bg-white dark:bg-slate-800 border border-transparent dark:border-slate-750/50 lg:rounded-xl">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Filters</h2>
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-md text-gray-400 dark:text-slate-500 hover:text-gray-500 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-350 mb-2">
                Status
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="status"
                    value=""
                    checked={localFilters.status === ""}
                    onChange={(e) =>
                      handleFilterChange("status", e.target.value)
                    }
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-slate-705 dark:bg-slate-900"
                  />
                  <span className="ml-2 text-sm text-gray-700 dark:text-slate-300">All</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="status"
                    value="lost"
                    checked={localFilters.status === "lost"}
                    onChange={(e) =>
                      handleFilterChange("status", e.target.value)
                    }
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-slate-705 dark:bg-slate-900"
                  />
                  <span className="ml-2 text-sm text-gray-700 dark:text-slate-300">Lost</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="status"
                    value="found"
                    checked={localFilters.status === "found"}
                    onChange={(e) =>
                      handleFilterChange("status", e.target.value)
                    }
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-slate-705 dark:bg-slate-900"
                  />
                  <span className="ml-2 text-sm text-gray-700 dark:text-slate-300">Found</span>
                </label>
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-355 mb-2">
                Category
              </label>
              <select
                value={localFilters.category}
                onChange={(e) => handleFilterChange("category", e.target.value)}
                className="w-full bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              >
                <option value="" className="bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100">All Categories</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id} className="bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100">
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-355 mb-2">
                Date Range
              </label>
              <div className="space-y-2">
                <div>
                  <label className="block text-xs text-gray-500 dark:text-slate-400 mb-1">
                    From
                  </label>
                  <input
                    type="date"
                    value={localFilters.dateFrom}
                    onChange={(e) =>
                      handleFilterChange("dateFrom", e.target.value)
                    }
                    className="w-full bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 dark:text-slate-400 mb-1">To</label>
                  <input
                    type="date"
                    value={localFilters.dateTo}
                    onChange={(e) =>
                      handleFilterChange("dateTo", e.target.value)
                    }
                    className="w-full bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Location Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-355 mb-2">
                Location
              </label>
              <div className="space-y-2">
                <button
                  onClick={getCurrentLocation}
                  className="w-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 py-2 px-4 rounded-md hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors duration-200 flex items-center justify-center font-medium"
                >
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  Use My Location
                </button>
                {localFilters.location && (
                  <div className="text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/20 p-2 rounded border border-green-200 dark:border-green-900/30">
                    Location set: {localFilters.location.lat.toFixed(4)},{" "}
                    {localFilters.location.lng.toFixed(4)}
                  </div>
                )}
                <div>
                  <label className="block text-xs text-gray-500 dark:text-slate-400 mb-1">
                    Search Radius (meters)
                  </label>
                  <input
                    type="number"
                    value={localFilters.radius}
                    onChange={(e) =>
                      handleFilterChange("radius", parseInt(e.target.value))
                    }
                    min="1000"
                    max="50000"
                    step="1000"
                    className="w-full bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 dark:border-slate-700 p-4 space-y-2 bg-gray-50/50 dark:bg-slate-900/30">
            <button
              onClick={handleApplyFilters}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200 font-medium"
            >
              Apply Filters
            </button>
            <button
              onClick={handleClearAll}
              className="w-full bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 py-2 px-4 rounded-md hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors duration-200 font-medium"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default FilterSidebar;
