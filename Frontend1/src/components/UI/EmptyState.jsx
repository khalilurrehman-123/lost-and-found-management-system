const EmptyState = ({
  title = "No items found",
  description = "Try adjusting your search or filters to find what you're looking for.",
  icon: Icon,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="text-gray-400 mb-4">
        {Icon ? (
          <Icon className="w-16 h-16" />
        ) : (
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
              d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        )}
      </div>
      <h3 className="text-lg font-medium text-gray-900 dark:text-slate-100 mb-2">{title}</h3>
      <p className="text-gray-500 dark:text-slate-400 text-center max-w-sm mb-6">{description}</p>
      {action && <div className="flex space-x-3">{action}</div>}
    </div>
  );
};

export default EmptyState;
