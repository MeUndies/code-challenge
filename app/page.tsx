import { Metadata } from "next";
import { ProductSearchResults, searchProducts } from "./lib/shopify";
import { CartButton } from "./components/CartButton";
import { ProductDetailsButton } from "./components/ProductDetailsButton";

export const metadata: Metadata = {
  title: "Shopify Product Search"
};

type SearchParams = {
  q?: string;
  after?: string;
  before?: string;
  page?: string;
  productType?: string;
};

type PageProps = {
  searchParams: Promise<SearchParams>;
}


export default async function Home({ searchParams }: PageProps) {
  const { q = "", after, before, page: pageParam, productType: productTypeParam } = await searchParams;
  const trimmedQ = q.trim();
  const selectedProductType = productTypeParam ?? "";
  const hasProductTypeFilter = !!selectedProductType;
  const shouldSearch = Boolean(trimmedQ || hasProductTypeFilter);
  const currentPage = pageParam && !Number.isNaN(Number(pageParam))
    ? Math.max(parseInt(pageParam, 10), 1)
    : 1;

  let productsData: ProductSearchResults | null = null;
  let error: string | null = null;

  if (shouldSearch) {
    try {
      productsData = await searchProducts({
        query: trimmedQ,
        pageSize: 20,
        after: before ? null : after,
        before: before ?? null,
        productType: selectedProductType || undefined,
      });
    } catch (e) {
      console.error(e);
      error = "Something went wrong fetching products. Please try again.";
    }
  }
  
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="flex justify-end">
          <CartButton />
        </div>
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Product Search
            </h1>
            <p className="text-sm text-slate-400">
              Enter a search term or choose a product type to find products
            </p>
          </div>
        </div>

        <form className="mb-8 flex gap-2" method="GET" action="/">
          <input type="text" name="q" defaultValue={trimmedQ} placeholder="Search products" className="flex-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none ring-0 focus:border-purple-400 focus:ring-2 focus:ring-purple-500" />
          <select name="productType" defaultValue={selectedProductType} className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm">
            <option value="">All types</option>
            <option value="accessories">Accessories</option>
            <option value="snowboard">Snowboards</option>
            <option value="giftcard">Gift Card</option>
          </select>
          <input type="hidden" name="page" value="1" />
          <button type="submit" className="rounded-md bg-purple-500 px-4 py-2 text-sm font-medium text-white hover:bg-purple-400">
            Search
          </button>
        </form>

        {error && (
          <div className="mb-4 rounded-md border border-red-500 bg-red-950 px-4 py-2 text-sm text-red-100">
            {error}
          </div>
        )}

        {shouldSearch && !error && productsData && productsData.products.length === 0 && (
          <p className="text-sm text-slate-400">
            No products found
            {trimmedQ && (
              <>{" "}for <span className="font-semibold">"{trimmedQ}"</span></>
            )}
            {selectedProductType && (
              <>{" "}in{" "}<span className="font-semibold">{selectedProductType}</span></>
            )}
            .
          </p>
        )}

        {shouldSearch && !error && productsData && productsData.products.length > 0 && (
          <>
            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {productsData.products.map((product) => (
                <div key={product.id} className="rounded-md border border-slate-700">
                  <div className="w-full aspect-[4/5] bg-slate-800">
                    {product.imageUrl ? (
                      <img className="h-full w-full rounded-t object-cover" src={product.imageUrl} alt={product.title} />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                        No image available
                      </div>
                    )}
                  </div>
                  <div className="my-2 mx-1">
                    <h2 className="truncate text-sm font-medium">
                      {product.title}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {product.price ?? "Price unavailable"}
                    </p>
                    <div className="my-2">
                      <ProductDetailsButton product={product} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-between gap-4">
              {productsData.pageInfo.hasPreviousPage && productsData.pageInfo.startCursor ? (
                <form method="GET" action="/">
                  <input type="hidden" name="q" value={trimmedQ} />
                  {selectedProductType && (
                    <input type="hidden" name="productType" value={selectedProductType} />
                  )}
                  <input type="hidden" name="before" value={productsData.pageInfo.startCursor} />
                  <input type="hidden" name="page" value={Math.max(currentPage - 1, 1)} />
                  <button type="submit" className="rounded-md border border-slate-700 px-3 py-2 text-xs text-slate-100 hover:border-purple-400">
                    Previous
                  </button>
                </form>
              ) : (
                <span className="text-xs text-slate-400"> </span>
              )}

              <span className="text-xs text-slate-400">Page {currentPage}</span>

              {productsData.pageInfo.hasNextPage && productsData.pageInfo.endCursor ? (
                <form method="GET" action="/">
                  <input type="hidden" name="q" value={trimmedQ} />
                  {selectedProductType && (
                    <input type="hidden" name="productType" value={selectedProductType} />
                  )}
                  <input type="hidden" name="after" value={productsData.pageInfo.endCursor} />
                  <input type="hidden" name="page" value={currentPage + 1} />
                  <button type="submit" className="rounded-md border border-slate-700 px-3 py-2 text-xs text-slate-100 hover:border-purple-400">
                    Next
                  </button>
                </form>
              ) : (
                <span className="text-xs text-slate-600"> </span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
