import { useState, useEffect, useCallback, useRef } from 'react';
import { ShopifyProduct } from '@/types/shopify';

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


export function useProducts(searchQuery?: string): UseProductsReturn {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pageInfo, setPageInfo] = useState<PageInfo | null>(null);
  const [totalProducts, setTotalProducts] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [paginationState, setPaginationState] = useState<PaginationState>({
    first: 20,
  });
  const previousSearchQuery = useRef<string | undefined>(searchQuery);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const searchParams = new URLSearchParams();

      // build the params for the GET request
      if (searchQuery) searchParams.set('query', searchQuery);
      if (paginationState.first) searchParams.set('first', paginationState.first.toString());
      if (paginationState.after) searchParams.set('after', paginationState.after);
      if (paginationState.last) searchParams.set('last', paginationState.last.toString());
      if (paginationState.before) searchParams.set('before', paginationState.before);
      if (paginationState.sortKey) searchParams.set('sortKey', paginationState.sortKey);
      if (paginationState.reverse !== undefined) searchParams.set('reverse', paginationState.reverse.toString());

      const response = await fetch(`/api/products?${searchParams.toString()}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setProducts(data.products || []);
      setPageInfo(data.pageInfo || null);
      setTotalProducts(data.products?.length || 0);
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
      console.log('loadNextPage', { pageInfo })
      setCurrentPage(prev => prev + 1);
      setPaginationState({
        first: 20,
        after: pageInfo.endCursor,
      });
    }
  }, [pageInfo, loading]);

  const loadPreviousPage = useCallback(() => {
    console.log('loadPreviousPage', { pageInfo })
    if (pageInfo?.hasPreviousPage && pageInfo.startCursor && !loading) {
      setCurrentPage(prev => Math.max(1, prev - 1));
      setPaginationState({
        last: 20,
        before: pageInfo.startCursor,
      });
    }
  }, [pageInfo, loading]);

  const refreshProducts = useCallback(() => {
    setCurrentPage(1);
    setPaginationState({
      first: 20,
    });
  }, []);

  // Reset pagination when search query changes
  useEffect(() => {
    if (previousSearchQuery.current !== searchQuery) {
      setCurrentPage(1);
      setPaginationState({
        first: 20,
      });
      previousSearchQuery.current = searchQuery;
    }
  }, [searchQuery]);

  // Fetch products when pagination state changes
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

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