'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useSearch } from '@/hooks/useSearch';
import { useEffect } from 'react';
import { SearchBar } from '@/components';

interface SearchSectionProps {
  initialQuery?: string;
}

export default function SearchSection({ initialQuery = '' }: SearchSectionProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    query,
    debouncedQuery,
    setQuery,
    clearSearch,
    searchHistory,
    addToHistory,
  } = useSearch(300, initialQuery);

  // No need for additional sync - useSearch already initializes with initialQuery

  // Handle URL updates when debounced query changes
  useEffect(() => {
    const currentQuery = searchParams.get('q') || '';

    if (debouncedQuery !== currentQuery) {
      const params = new URLSearchParams();


      if (debouncedQuery && debouncedQuery.trim()) {
        // Build the query param and also save it into history
        params.set('q', debouncedQuery.trim());
        addToHistory(debouncedQuery.trim());
      }

      // Always ensure page parameter is reset when search changes
      // Don't include any existing page parameter in new URL
      const newUrl = params.toString() ? `/?${params.toString()}` : '/';
      router.replace(newUrl, { scroll: false });
    }
  }, [debouncedQuery, searchParams, router, addToHistory]);

  const handleClear = () => {
    clearSearch();
  };

  const handleSearchFromHistory = (historyQuery: string) => {
    setQuery(historyQuery);
    addToHistory(historyQuery);
  };

  return (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Search MeUndies Product Catalog
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          New Arrivals, Seasonal Wear & More
        </p>
        <SearchBar
          value={query}
          onChange={setQuery}
          onClear={handleClear}
          searchHistory={searchHistory}
          onSelectFromHistory={handleSearchFromHistory}
        />
      </div>
    </div>
  );
}