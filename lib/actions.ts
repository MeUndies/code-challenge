'use server';

import { shopifyFetch } from '@/lib/shopify';
import { SEARCH_PRODUCTS_QUERY, GET_PRODUCTS_QUERY } from '@/lib/queries';
import { ShopifyProductsResponse, ProductSearchParams, ShopifyProduct } from '@/types/shopify';
import { PageInfo } from '@/hooks/useProducts';

// In-memory cache implementation
interface CacheEntry {
  data: {
    products: ShopifyProduct[];
    pageInfo: PageInfo;
  };
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCacheKey(params: ProductSearchParams): string {
  return JSON.stringify({
    query: params.query || '',
    first: params.first,
    after: params.after,
    last: params.last,
    before: params.before,
    sortKey: params.sortKey,
    reverse: params.reverse,
  });
}

function isValidCacheEntry(entry: CacheEntry): boolean {
  return Date.now() - entry.timestamp < CACHE_TTL;
}

export async function searchProducts(params: ProductSearchParams): Promise<{
  products: ShopifyProduct[];
  pageInfo: PageInfo;
}> {
  try {
    // Check cache first
    const cacheKey = getCacheKey(params);
    const cachedEntry = cache.get(cacheKey);

    if (cachedEntry && isValidCacheEntry(cachedEntry)) {
      console.log('Cache hit for:', cacheKey);
      return cachedEntry.data;
    }

    // Set default pagination - use 'first: 20' for initial load and forward pagination
    const searchParams = { ...params };

    console.log({ searchParams })

    if (!searchParams.first && !searchParams.last) {
      searchParams.first = 20;
    }

    const query = searchParams.query ? SEARCH_PRODUCTS_QUERY : GET_PRODUCTS_QUERY;

    console.log({ query })
    // Filter out undefined values and build clean variables
    const variables: Record<string, unknown> = {};

    if (searchParams.query) {
      // For search queries, use forward pagination only
      variables.query = searchParams.query;
      if (searchParams.first) variables.first = searchParams.first;
      if (searchParams.after) variables.after = searchParams.after;
      if (searchParams.sortKey) variables.sortKey = searchParams.sortKey;
      if (searchParams.reverse !== undefined) variables.reverse = searchParams.reverse;
    } else {
      // For regular product listing, allow all pagination types
      if (searchParams.first) variables.first = searchParams.first;
      if (searchParams.after) variables.after = searchParams.after;
      if (searchParams.last) variables.last = searchParams.last;
      if (searchParams.before) variables.before = searchParams.before;
      if (searchParams.sortKey) variables.sortKey = searchParams.sortKey;
      if (searchParams.reverse !== undefined) variables.reverse = searchParams.reverse;
    }

    console.log('Shopify API request:', {
      queryType: searchParams.query ? 'SEARCH' : 'GET_ALL',
      originalParams: searchParams,
      finalVariables: variables,
    });

    const data = await shopifyFetch<ShopifyProductsResponse>({
      query,
      variables: variables as Record<string, unknown>,
    });

    const result = {
      products: data.products.edges.map(edge => edge.node),
      pageInfo: data.products.pageInfo,
    };

    // Store in cache
    cache.set(cacheKey, {
      data: result,
      timestamp: Date.now(),
    });

    console.log('Cache miss, stored new entry for:', cacheKey);
    return result;
  } catch (error) {
    console.error('Product search error:', error);
    throw new Error('Failed to fetch products');
  }
}

// Cache management functions
export async function clearProductCache(): Promise<void> {
  cache.clear();
}

export async function getCacheStats(): Promise<{ size: number; keys: string[]; }> {
  return {
    size: cache.size,
    keys: Array.from(cache.keys()),
  };
}