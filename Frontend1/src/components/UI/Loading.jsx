const Loading = ({ size = "md", className = "" }) => {
  const sizes = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <div
        className={`animate-spin rounded-full border-2 border-gray-300 dark:border-slate-700 border-t-blue-600 dark:border-t-blue-500 ${sizes[size]}`}
      ></div>
    </div>
  );
};

export default Loading;
