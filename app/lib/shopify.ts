const STORE_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN!;
const STOREFRONT_TOKEN = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN!;
const API_VERSION = process.env.SHOPIFY_STOREFRONT_API_VERSION ?? "2025-10";

if (!STORE_DOMAIN || !STOREFRONT_TOKEN) {
    throw new Error("Missing Shopify storefront env vars");
}

const endpoint = `https://${STORE_DOMAIN}/api/${API_VERSION}/graphql.json`;

export type ProductVariant = {
    id: string;
    title: string;
    price: string | null;
}

export type ProductCard = {
    id: string;
    handle: string;
    title: string;
    imageUrl: string | null;
    price: string | null;
    description: string | null;
    variantId: string | null;
    productType: string | null;
    variants: ProductVariant[];
};

export type ProductSearchResults = {
    products: ProductCard[];
    pageInfo: {
        hasNextPage: boolean;
        hasPreviousPage: boolean;
        startCursor: string | null;
        endCursor: string | null;
    };
};


type ProductSearchGQLResponse = {
    products: {
        edges: {
            cursor: string;
            node: {
                id: string;
                handle: string;
                title: string;
                description: string;
                featuredImage: { url: string; altText: string | null } | null;
                priceRange: {
                    minVariantPrice: { amount: string; currencyCode: string };
                };
                variants: {
                    edges: {
                        node: {
                            id: string;
                            title: string
                            price: {
                                amount: string;
                                currencyCode: string
                            } | null;
                        }
                    }[];
                } | null;
                productType: string;
            };
        }[];
        pageInfo: { hasNextPage: boolean; hasPreviousPage: boolean; startCursor: string | null; endCursor: string | null };
    };
};

export async function shopifyFetch<T>(query: string, variables?: Record<string, any>): Promise<T> {
    const res = await fetch(endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Shopify-Storefront-Access-Token": STOREFRONT_TOKEN,
        },
        body: JSON.stringify({ query, variables }),
        cache: "no-store",
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(`Shopify API error: ${res.status} - ${text}`);
    }

    const json = await res.json();
    if (json.errors) {
        throw new Error(JSON.stringify(json.errors));
    }

    return json.data;
}

export async function searchProducts(args: {
    query: string;
    pageSize: number;
    after?: string | null;
    before?: string | null;
    productType?: string;
}): Promise<ProductSearchResults> {
    const { query, pageSize, after, before, productType } = args;
    let searchQuery = query;

    if (productType) {
        searchQuery = `${query} product_type:"${productType}"`;
    }
    const variables: Record<string, any> = { query: searchQuery };

    if (before) {
        variables.last = pageSize;
        variables.before = before;
    } else {
        variables.first = pageSize;
        variables.after = after ?? null;
    }

    const gql = `
        query Products($query: String!, $first: Int, $last: Int, $after: String, $before: String) {
            products(query: $query, first: $first, last: $last, after: $after, before: $before) {
                edges {
                    cursor
                    node {
                        id
                        handle
                        title
                        description
                        productType
                        featuredImage {
                            url
                            altText
                        }
                        priceRange {
                            minVariantPrice {
                                amount
                                currencyCode
                            }
                        }
                        variants(first: 100) {
                            edges {
                                node {
                                    id
                                    title
                                    price {
                                        amount
                                        currencyCode
                                    }
                                }
                            }
                        }
                    }
                }
                pageInfo {
                    hasNextPage
                    hasPreviousPage
                    startCursor
                    endCursor
                }
            }
        }
    `;

    const data = await shopifyFetch<ProductSearchGQLResponse>(gql, variables);
    
    return {
        products: data.products.edges.map(({ node }) => ({
            id: node.id,
            handle: node.handle,
            title: node.title,
            imageUrl: node.featuredImage?.url ?? null,
            price: node.priceRange?.minVariantPrice
                ? `${node.priceRange.minVariantPrice.amount} ${node.priceRange.minVariantPrice.currencyCode}`
                : null,
            description: node?.description ?? null,
            variantId: node.variants?.edges?.[0]?.node.id ?? null,
            variants: node.variants?.edges.map((edge) => ({
                id: edge.node.id,
                title: edge.node.title,
                price: edge.node.price
                    ? `${edge.node.price.amount} ${edge.node.price.currencyCode}`
                    : null,
            })) ?? [],
            productType: node.productType ?? null,
        })),
        pageInfo: data.products.pageInfo,
    };
}