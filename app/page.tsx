import { Header, SearchSection, ProductSection } from '@/components';
import { searchProducts } from '@/lib/actions';
import { ShopifyProduct } from '@/types/shopify';

interface PageProps {
  searchParams: {
    q?: string;
    page?: string;
  };
}

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;
  const query = params.q;
  const page = parseInt(params.page || '1');

  // Server-side data fetching
  let initialProducts: ShopifyProduct[] = [];
  let initialPageInfo = null;

  try {
    // For search queries, always start from page 1 on server-side
    // Client-side useProducts hook will handle search pagination properly
    if (query) {
      const result = await searchProducts({
        query,
        first: 20,
      });
      initialProducts = result.products;
      initialPageInfo = result.pageInfo;
    } else if (page === 1) {
      // Only fetch initial data for non-search, page 1 requests
      // For other pages, let client-side handle pagination
      const result = await searchProducts({
        first: 20,
      });
      initialProducts = result.products;
      initialPageInfo = result.pageInfo;
    }
    // For non-search pages > 1, skip server-side fetch and let client handle
  } catch (error) {
    console.error('Failed to fetch initial products:', error);
    // Continue with empty state - client will handle error
  }

  return (
    <div className="min-h-screen">
      <Header />

      <main>
        {/* Hero/Search Section */}
        <SearchSection initialQuery={query} />

        {/* Results Section */}
        <div className="bg-gray-50 min-h-screen">
          <ProductSection
            initialProducts={initialProducts}
            initialPageInfo={initialPageInfo}
            searchQuery={query}
            initialPage={page}
          />
        </div>
      </main>
    </div>
  );
}
