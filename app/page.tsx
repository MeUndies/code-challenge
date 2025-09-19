'use client';

import { useEffect, useMemo } from 'react';
import { Header, SearchBar, ProductGrid, Pagination } from '@/components';
import { useSearch } from '@/hooks/useSearch';
import { useProducts } from '@/hooks/useProducts';

export default function Home() {
  const {
    query,
    debouncedQuery,
    setQuery,
    clearSearch,
    isSearching,
    searchHistory,
    addToHistory,
  } = useSearch();

  const {
    products,
    loading,
    error,
    pageInfo,
    loadNextPage,
    loadPreviousPage,
    refreshProducts,
    totalProducts,
    currentPage,
  } = useProducts(debouncedQuery || undefined);

  // Add search query to history when user performs a search
  useEffect(() => {
    if (debouncedQuery && debouncedQuery.length > 0) {
      addToHistory(debouncedQuery);
    }
  }, [debouncedQuery, addToHistory]);

  const handleSearchFromHistory = (historyQuery: string) => {
    setQuery(historyQuery);
    addToHistory(historyQuery);
  };

  const isEmpty = useMemo(() => !loading && products.length === 0, [loading, products]);

  return (
    <div className="min-h-screen">
      <Header />

      <main>
        {/* Hero Section */}
        <div className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Discover Amazing Products
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Search through our curated collection of quality items
            </p>
            <SearchBar
              value={query}
              onChange={setQuery}
              onClear={clearSearch}
              searchHistory={searchHistory}
              onSelectFromHistory={handleSearchFromHistory}
            />
          </div>
        </div>

        {/* Results Section */}
        <div className="bg-gray-50 min-h-screen">
          {/* Results Header */}
          {(isSearching || totalProducts > 0) && !loading && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex items-center justify-between">
                <div>
                  {isSearching ? (
                    <h2 className="text-lg font-medium text-gray-900">
                      Search results for &quot;{debouncedQuery}&quot;
                    </h2>
                  ) : (
                    <h2 className="text-lg font-medium text-gray-900">
                      All Products
                    </h2>
                  )}
                  {totalProducts > 0 && (
                    <p className="text-sm text-gray-500 mt-1">
                      Showing {totalProducts} products
                    </p>
                  )}
                </div>
                {isSearching && (
                  <button
                    onClick={clearSearch}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Clear search
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Product Grid */}
          <ProductGrid
            products={products}
            isLoading={loading}
            isEmpty={isEmpty}
            isSearching={isSearching}
            searchQuery={debouncedQuery}
            error={error}
            onRetry={refreshProducts}
          />

          {/* Pagination */}
          {pageInfo && !error && (
            <Pagination
              hasNextPage={pageInfo.hasNextPage}
              hasPreviousPage={pageInfo.hasPreviousPage}
              onNextPage={loadNextPage}
              onPreviousPage={loadPreviousPage}
              loading={loading}
              totalResults={totalProducts}
              currentPage={currentPage}
            />
          )}
        </div>
      </main>
    </div>
  );
}
