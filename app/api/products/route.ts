import { NextRequest, NextResponse } from 'next/server';
import { shopifyFetch } from '@/lib/shopify';
import { SEARCH_PRODUCTS_QUERY, GET_PRODUCTS_QUERY } from '@/lib/queries';
import { ShopifyProductsResponse, ProductSearchParams } from '@/types/shopify';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const params: ProductSearchParams = {
      query: searchParams.get('query') || undefined,
      first: searchParams.get('first') ? parseInt(searchParams.get('first')!) : undefined,
      after: searchParams.get('after') || undefined,
      last: searchParams.get('last') ? parseInt(searchParams.get('last')!) : undefined,
      before: searchParams.get('before') || undefined,
      sortKey: (searchParams.get('sortKey') as ProductSearchParams['sortKey']) || 'RELEVANCE',
      reverse: searchParams.get('reverse') === 'true',
    };

    // Set default pagination - use 'first: 20' for initial load and forward pagination
    if (!params.first && !params.last) {
      params.first = 20;
    }

    const query = params.query ? SEARCH_PRODUCTS_QUERY : GET_PRODUCTS_QUERY;
    const variables = params.query
      ? params
      : {
          first: params.first,
          after: params.after,
          last: params.last,
          before: params.before,
          sortKey: params.sortKey,
          reverse: params.reverse
        };

    const data = await shopifyFetch<ShopifyProductsResponse>({
      query,
      variables: variables as Record<string, unknown>,
    });

    return NextResponse.json({
      products: data.products.edges.map(edge => edge.node),
      pageInfo: data.products.pageInfo,
    });
  } catch (error) {
    console.error('Product search error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}