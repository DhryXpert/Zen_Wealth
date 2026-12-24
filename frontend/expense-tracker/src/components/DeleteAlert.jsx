const DeleteAlert = ({ content, onDelete, onCancel, isDeleting = false }) => {
  return (
    <div>
      <p className="text-sm text-[var(--text-secondary)]">{content}</p>

      <div className="flex justify-end gap-3 mt-6">
        {onCancel && (
          <button
            type="button"
            className="px-4 py-2 text-xs md:text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] rounded-lg hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          className="px-4 py-2 text-xs md:text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={onDelete}
          disabled={isDeleting}
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </div>
  );
};

export default DeleteAlert;
