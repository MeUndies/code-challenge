interface PaginationProps {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  onNextPage: () => void;
  onPreviousPage: () => void;
  loading?: boolean;
  totalResults?: number;
  currentPage?: number;
  isSearchResult?: boolean;
}

export default function Pagination({
  hasNextPage,
  hasPreviousPage,
  onNextPage,
  onPreviousPage,
  loading = false,
  totalResults,
  currentPage = 1,
  isSearchResult = false,
}: PaginationProps) {
  if (!hasNextPage && !hasPreviousPage) {
    return null;
  }

  return (
    <div className="flex flex-col items-center justify-center px-4 py-8 sm:px-6">
      {/* Results info - centered above pagination */}
      {totalResults && (
        <p className="text-sm text-gray-700 mb-4">
          Showing <span className="font-medium">{totalResults}</span> results
        </p>
      )}

      {/* Centered pagination */}
      <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
        <button
          onClick={onPreviousPage}
          disabled={!hasPreviousPage || loading || isSearchResult}
          className="relative inline-flex items-center cursor-pointer rounded-l-md px-3 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="sr-only">Previous</span>
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {/* Page number */}
        <span className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 focus:outline-offset-0 min-w-[4rem] justify-center">
          {/* Show loading state - in production, consider more elegant solution such as loading spinner.  */}
          {loading ? '...' : currentPage}
        </span>

        <button
          onClick={onNextPage}
          disabled={!hasNextPage || loading}
          className="relative inline-flex items-center cursor-pointer rounded-r-md px-3 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="sr-only">Next</span>
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </nav>
    </div>
  );
}