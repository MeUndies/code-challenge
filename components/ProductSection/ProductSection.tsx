'use client';

import { useProducts } from '@/hooks/useProducts';
import { ProductGrid, Pagination } from '@/components';
import { ShopifyProduct } from '@/types/shopify';
import { PageInfo } from '@/hooks/useProducts';

interface ProductSectionProps {
  initialProducts?: ShopifyProduct[];
  initialPageInfo?: PageInfo | null;
  searchQuery?: string;
  initialPage?: number;
}

export default function ProductSection({
  initialProducts = [],
  initialPageInfo = null,
  searchQuery,
  initialPage = 1,
}: ProductSectionProps) {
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
  } = useProducts(searchQuery, {
    initialProducts,
    initialPageInfo,
    initialPage,
  });

  return (
    <>
      {/* Results Header */}
      {(searchQuery || totalProducts > 0) && !loading && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              {searchQuery ? (
                <h2 className="text-lg font-medium text-gray-900">
                  Search results for &quot;{searchQuery}&quot;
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
          </div>
        </div>
      )}

      {/* Product Grid */}
      <ProductGrid
        products={products}
        isLoading={loading}
        isEmpty={!loading && products.length === 0}
        isSearching={!!searchQuery}
        searchQuery={searchQuery}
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
          isSearchResult={!!searchQuery}
        />
      )}
    </>
  );
}