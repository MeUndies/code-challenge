import { useState, useEffect, useCallback, useRef } from 'react';
import { ProductSearchParams, ShopifyProduct } from '@/types/shopify';
import { searchProducts } from '@/lib/actions';

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor: string;
  endCursor: string;
}

export interface UseProductsReturn {
  products: ShopifyProduct[];
  loading: boolean;
  error: string | null;
  pageInfo: PageInfo | null;
  loadNextPage: () => void;
  loadPreviousPage: () => void;
  refreshProducts: () => void;
  totalProducts: number;
  currentPage: number;
}

interface PaginationState {
  first?: number;
  after?: string;
  last?: number;
  before?: string;
  sortKey?: string;
  reverse?: boolean;
}


export function useProducts(
  searchQuery?: string,
  options?: {
    initialProducts?: ShopifyProduct[];
    initialPageInfo?: PageInfo | null;
    initialPage?: number;
  }
): UseProductsReturn {
  const [products, setProducts] = useState<ShopifyProduct[]>(options?.initialProducts || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageInfo, setPageInfo] = useState<PageInfo | null>(options?.initialPageInfo || null);
  const [totalProducts, setTotalProducts] = useState(options?.initialProducts?.length || 0);
  const [currentPage, setCurrentPage] = useState(options?.initialPage || 1);
  const [paginationState, setPaginationState] = useState<PaginationState>({
    first: 20,
  });
  const previousSearchQuery = useRef<string | undefined>(searchQuery);
  const hasInitialData = useRef(Boolean(options?.initialProducts?.length));
  const searchCursors = useRef<{ after?: string }>({});

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params: ProductSearchParams = {
        query: searchQuery,
      };

      if (searchQuery) {
        params.first = paginationState.first ?? 20;
        if (searchCursors.current.after) {
          params.after = searchCursors.current.after;
        }
      } else {
        Object.assign(params, paginationState);
      }

      const data = await searchProducts(params);

      setProducts(data.products || []);
      setPageInfo(data.pageInfo || null);
      setTotalProducts(data.products?.length || 0);

      if (searchQuery && data.pageInfo?.endCursor) {
        searchCursors.current.after = data.pageInfo.endCursor;
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch products');
      setProducts([]);
      setPageInfo(null);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, paginationState]);

  const loadNextPage = useCallback(() => {
    if (pageInfo?.hasNextPage && pageInfo.endCursor && !loading) {
      console.log('loadNextPage', { pageInfo, searchQuery })
      setCurrentPage(prev => prev + 1);

      if (searchQuery) {
        // For search, just update the search cursors and trigger refetch
        searchCursors.current = { after: pageInfo.endCursor };
        setPaginationState(prev => ({ ...prev })); // Trigger useEffect
      } else {
        // For regular pagination, use the normal pagination state
        setPaginationState({
          first: 20,
          after: pageInfo.endCursor,
          last: undefined,
          before: undefined,
        });
      }
    }
  }, [pageInfo, loading, searchQuery]);

  const loadPreviousPage = useCallback(() => {
    console.log('loadPreviousPage', { pageInfo, searchQuery })
    // Don't allow backward pagination when searching - Shopify search doesn't support it well
    if (searchQuery) {
      console.log('Backward pagination disabled for search queries');
      return;
    }

    if (pageInfo?.hasPreviousPage && pageInfo.startCursor && !loading) {
      setCurrentPage(prev => Math.max(1, prev - 1));
      setPaginationState({
        last: 20,
        before: pageInfo.startCursor,
        first: undefined,
        after: undefined,
      });
    }
  }, [pageInfo, loading, searchQuery]);

  const refreshProducts = useCallback(() => {
    setCurrentPage(1);
    setPaginationState({
      first: 20,
      after: undefined,
      before: undefined,
      last: undefined,
    });
  }, []);

  // Reset pagination when search query changes
  useEffect(() => {
    if (previousSearchQuery.current !== searchQuery) {
      // Only reset if this isn't the initial render with initial data
      if (!hasInitialData.current) {
        setCurrentPage(1);
        setPaginationState({
          first: 20,
          after: undefined,
          before: undefined,
          last: undefined,
        });
      };
      searchCursors.current = {};
      previousSearchQuery.current = searchQuery;
    }
  }, [searchQuery]);

  // Fetch products when search query or pagination changes
  useEffect(() => {
    const isInitialRender = hasInitialData.current;

    // Skip initial fetch if we have initial data and this is the first render
    if (isInitialRender) {
      hasInitialData.current = false;
      return;
    }

    fetchProducts();
  }, [searchQuery, paginationState.first, paginationState.after, paginationState.before, paginationState.last, fetchProducts]);

  return {
    products,
    loading,
    error,
    pageInfo,
    loadNextPage,
    loadPreviousPage,
    refreshProducts,
    totalProducts,
    currentPage,
  };
}