import { useDispatch, useSelector } from "react-redux";
import { setPagination } from "../../features/items/itemsSlice";

const Pagination = () => {
  const dispatch = useDispatch();
  const { pagination, loading, items } = useSelector((state) => state.items);

  const handleLoadMore = () => {
    if (!loading && pagination.hasMore) {
      dispatch(
        setPagination({
          page: pagination.page + 1,
        }),
      );
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="flex justify-center py-8">
      {pagination.hasMore ? (
        <button
          onClick={handleLoadMore}
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {loading ? (
            <div className="flex items-center">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Loading...
            </div>
          ) : (
            "Load More"
          )}
        </button>
      ) : (
        <div className="text-gray-500 dark:text-slate-400 text-sm">No more items to load</div>
      )}
    </div>
  );
};

export default Pagination;
