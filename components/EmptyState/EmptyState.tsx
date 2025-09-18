interface EmptyStateProps {
  title?: string;
  message?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export default function EmptyState({
  title = "No products found",
  message = "Try adjusting your search terms or browse our full collection.",
  action
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-16 space-y-6 text-center">
      <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
        <svg
          className="w-10 h-10 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      <div className="space-y-3 max-w-md">
        <h3 className="text-2xl font-bold text-foreground">{title}</h3>
        <p className="text-muted-foreground leading-relaxed">{message}</p>
      </div>

      {action && (
        <button
          onClick={action.onClick}
          className="inline-flex items-center px-6 py-3 border border-primary-200 text-base font-medium rounded-xl text-primary-700 bg-primary-50 hover:bg-primary-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 hover:shadow-soft transform hover:scale-105 transition-all duration-200 active:scale-95"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}