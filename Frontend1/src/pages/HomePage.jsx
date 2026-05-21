import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  fetchItems,
  searchItems,
  setPagination,
  resetItems,
  setFilters,
  setSearchMode,
} from "../features/items/itemsSlice";
import { fetchCategories } from "../features/categories/categoriesSlice";
import ItemCard from "../components/Items/ItemCard";
import SearchBar from "../components/UI/SearchBar";
import FilterSidebar from "../components/UI/FilterSidebar";
import Pagination from "../components/UI/Pagination";
import EmptyState from "../components/UI/EmptyState";
import Loader from "../components/UI/Loader";

const HomePage = () => {
  const dispatch = useDispatch();
  const { items, loading, error, filters, pagination, searchMode } =
    useSelector((state) => state.items);
  const { user } = useSelector((state) => state.auth);

  const initialRenderRef = useRef(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const applyLocalFilters = (itemsToFilter) => {
    return itemsToFilter.filter((item) => {
      const searchTerm = filters.search?.trim().toLowerCase();
      let matchesSearch = true;
      let matchesDate = true;

      if (searchTerm) {
        const title = item.title?.toLowerCase() || "";
        const description = item.description?.toLowerCase() || "";
        matchesSearch =
          title.includes(searchTerm) || description.includes(searchTerm);
      }

      if (filters.dateFrom) {
        matchesDate =
          matchesDate &&
          new Date(item.createdAt) >= new Date(filters.dateFrom + "T00:00:00");
      }

      if (filters.dateTo) {
        matchesDate =
          matchesDate &&
          new Date(item.createdAt) <= new Date(filters.dateTo + "T23:59:59");
      }

      return matchesSearch && matchesDate;
    });
  };

  const filteredItems = applyLocalFilters(items);

  // Initial load
  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchItems({}));
  }, [dispatch]);

  // Handle search and filters
  useEffect(() => {
    if (initialRenderRef.current) {
      initialRenderRef.current = false;
      return;
    }

    const hasSearchTerm = filters.search?.trim().length > 0;
    const hasBackendFilter =
      filters.category || filters.status || filters.location;
    const hasDateFilter = filters.dateFrom || filters.dateTo;

    if (!hasSearchTerm && !hasBackendFilter && !hasDateFilter) {
      dispatch(resetItems());
      dispatch(setSearchMode(false));
      dispatch(fetchItems({}));
      return;
    }

    if (hasBackendFilter) {
      const searchParams = {
        ...(filters.category && { category: filters.category }),
        ...(filters.status && { status: filters.status }),
        ...(filters.location && {
          lat: filters.location.lat,
          lng: filters.location.lng,
          radius: filters.radius,
        }),
        page: 1,
        limit: pagination.limit,
      };

      dispatch(setPagination({ page: 1 }));
      dispatch(searchItems(searchParams));
      return;
    }

    dispatch(setPagination({ page: 1, hasMore: false }));
    dispatch(fetchItems({ page: 1, limit: 1000 }));
  }, [
    filters.category,
    filters.status,
    filters.location,
    filters.radius,
    filters.search,
    filters.dateFrom,
    filters.dateTo,
    dispatch,
    // ✅ FIX 1: Removed pagination.limit from deps to prevent double trigger
  ]);

  // Handle pagination
  useEffect(() => {
    if (pagination.page > 1) {
      const hasBackendFilter =
        filters.category || filters.status || filters.location;

      if (hasBackendFilter) {
        const searchParams = {
          ...(filters.category && { category: filters.category }),
          ...(filters.status && { status: filters.status }),
          ...(filters.location && {
            lat: filters.location.lat,
            lng: filters.location.lng,
            radius: filters.radius,
          }),
          page: pagination.page,
          limit: pagination.limit,
        };
        dispatch(searchItems(searchParams));
      } else if (!filters.search && !filters.dateFrom && !filters.dateTo) {
        dispatch(
          fetchItems({
            page: pagination.page,
            limit: pagination.limit,
          }),
        );
      }
    }
  }, [
    pagination.page,
    pagination.limit,
    filters.category,
    filters.status,
    filters.location,
    filters.radius,
    filters.search,
    filters.dateFrom,
    filters.dateTo,
    dispatch,
  ]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const hasActiveFilters =
    filters.search ||
    filters.category ||
    filters.status ||
    filters.location ||
    filters.dateFrom ||
    filters.dateTo;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-200">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 shadow-sm border-b border-gray-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Lost & Found Items
            </h1>
            {user && (
              <Link
                to="/items/create"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
              >
                Post Item
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-slate-800 shadow-sm border-b border-gray-100 dark:border-slate-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4">
            <SearchBar />
            <button
              onClick={toggleSidebar}
              className="lg:hidden bg-gray-100 dark:bg-slate-750 text-gray-700 dark:text-slate-300 px-4 py-2 rounded-md hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors duration-200 flex items-center"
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
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
                />
              </svg>
              Filters
              {hasActiveFilters && (
                <span className="ml-2 bg-blue-600 text-white text-xs rounded-full px-2 py-1">
                  Active
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* ✅ FIX 2: Desktop Sidebar - unchanged, always visible on lg+ */}
          <div className="hidden lg:block w-80 shrink-0">
            <FilterSidebar isOpen={true} onClose={() => {}} />
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Active Filters Display */}
            {hasActiveFilters && (
              <div className="mb-6">
                <div className="flex flex-wrap gap-2">
                  {filters.status && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                      Status: {filters.status}
                      <button
                        onClick={() => dispatch(setFilters({ status: "" }))}
                        className="ml-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                      >
                        ×
                      </button>
                    </span>
                  )}
                  {filters.category && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400">
                      Category: {filters.category}
                      <button
                        onClick={() => dispatch(setFilters({ category: "" }))}
                        className="ml-2 text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-355"
                      >
                        ×
                      </button>
                    </span>
                  )}
                  {filters.location && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-400">
                      Location-based search
                      <button
                        onClick={() => dispatch(setFilters({ location: null }))}
                        className="ml-2 text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300"
                      >
                        ×
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="mb-6 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-md p-4">
                <div className="flex">
                  <div className="shrink-0">
                    <svg
                      className="h-5 w-5 text-red-400"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-800 dark:text-red-400">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Items Grid */}
            {loading && filteredItems.length === 0 ? (
              <Loader text="Loading items..." />
            ) : filteredItems.length === 0 ? (
              <EmptyState
                title="No items found"
                description={
                  hasActiveFilters
                    ? "Try adjusting your search criteria or filters."
                    : "Be the first to post a lost or found item!"
                }
                action={
                  user ? (
                    <Link
                      to="/items/create"
                      className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
                    >
                      Post an Item
                    </Link>
                  ) : (
                    <Link
                      to="/login"
                      className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
                    >
                      Login to Post
                    </Link>
                  )
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {filteredItems.map((item) => (
                    <ItemCard key={item._id} item={item} />
                  ))}
                </div>
                <Pagination />
              </>
            )}
          </div>
        </div>
      </div>

      {/* ✅ FIX 3: Mobile Sidebar - only mount when open to prevent double Redux subscription */}
      <div className="lg:hidden">
        {sidebarOpen && (
          <FilterSidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
        )}
      </div>
    </div>
  );
};

export default HomePage;
