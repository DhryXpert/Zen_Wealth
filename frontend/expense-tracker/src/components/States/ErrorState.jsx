import { LuTriangleAlert, LuRefreshCw } from "react-icons/lu";

const ErrorState = ({
  title = "Unable to load data",
  message = "Something went wrong while fetching your records. Please try again.",
  onRetry,
}) => {
  return (
    <div className="card flex flex-col items-center justify-center text-center py-10 px-6">
      <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-500/15 text-red-500 flex items-center justify-center mb-3">
        <LuTriangleAlert size={22} />
      </div>
      <h5 className="text-base font-semibold text-[var(--text-main)]">
        {title}
      </h5>
      <p className="text-xs text-[var(--text-muted)] max-w-md mt-1.5 leading-relaxed">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-primary text-white hover:bg-violet-600 transition-colors cursor-pointer"
        >
          <LuRefreshCw size={14} />
          Retry
        </button>
      )}
    </div>
  );
};

export default ErrorState;
