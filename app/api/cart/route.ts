import { shopifyFetch } from "@/app/lib/shopify";
import { cookies } from "next/headers";

const CART_COOKIE = "cart_id";

type CartCreateData = {
    cartCreate: {
        cart: {
            id: string;
        } | null;
        userErrors: {
            message: string;
        }[];
    };
};

type CartLinesAddData = {
    cartLinesAdd: {
        cart: {
            id: string;
        } | null;
        userErrors: {
            message: string;
        }[];
    };
};

const CART_CREATE_MUTATION = `
    mutation CartCreate($lines: [CartLineInput!]) {
        cartCreate(input: { lines: $lines }) {
            cart {
                id
            }
            userErrors {
                message
            }
        }
    }
`;

const CART_LINES_ADD_MUTATION = `
    mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
        cartLinesAdd(cartId: $cartId, lines: $lines) {
            cart {
                id
            }
            userErrors {
                message
            }
        }
    }
`;

const CART_QUERY = `
    query Cart($cartId: ID!) {
        cart(id: $cartId) {
            id
            checkoutUrl
            totalQuantity
            cost {
                subtotalAmount {
                    amount
                    currencyCode
                }
                totalAmount {
                    amount
                    currencyCode
                }
            }
            lines(first: 50) {
                edges {
                    node {
                        id
                        quantity
                        cost {
                            totalAmount {
                                amount
                                currencyCode
                            }
                        }
                        merchandise {
                            ... on ProductVariant {
                                id
                                title
                                product {
                                    title
                                }
                                price {
                                    amount
                                    currencyCode
                                }
                            }
                        }
                    }
                }
            }
        }
    }
`;

export type CartQueryData = {
    cart: {
        id: string;
        checkoutUrl: string;
        totalQuantity: number;
        cost: {
            subtotalAmount: { amount: string; currencyCode: string };
            totalAmount: { amount: string; currencyCode: string };
        };
        lines: {
            edges: {
                node: {
                    id: string;
                    quantity: number;
                    cost: {
                        totalAmount: { amount: string; currencyCode: string };
                    };
                    merchandise: {
                        id: string;
                        title: string;
                        product: { title: string };
                        price: { amount: string; currencyCode: string };
                    };
                };
            }[];
        };
    } | null;
};

async function getOrCreateCartId(variantId: string): Promise<string> {
    const cookieStore = await cookies();
    const existing = cookieStore.get(CART_COOKIE)?.value;
    const line = {
        merchandiseId: variantId,
        quantity: 1,
    };

    if (existing) {
        const data = await shopifyFetch<CartLinesAddData>(CART_LINES_ADD_MUTATION, {
            cartId: existing,
            lines: [line],
        });

        if (data.cartLinesAdd.userErrors.length === 0 && data.cartLinesAdd.cart?.id) {
            return data.cartLinesAdd.cart.id;
        }
    }

    const data = await shopifyFetch<CartCreateData>(CART_CREATE_MUTATION, {
        lines: [line],
    });

    const cartId = data.cartCreate.cart?.id;
    
    if(!cartId) {
        const msg = data.cartCreate.userErrors[0]?.message ?? "Unknown error creating cart";
        throw new Error(msg);
    }

    cookieStore.set(CART_COOKIE, cartId, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
    });

    return cartId;
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const variantId = body.variantId as string | undefined;

        if (!variantId) {
            return new Response(
                JSON.stringify({ ok: false, error: "Missing variantId" }),
                { status: 400 }
            );
        }

        const cartId = await getOrCreateCartId(variantId);

        return new Response(JSON.stringify({ ok: true, cartId }), {
            status: 200,
            headers: {
                "Content-Type": "application/json",
            },
        });
    } catch (e: any) {
        console.error(e);
        return new Response(
            JSON.stringify({ ok: false, error: e.message ?? "Unknown error" }),
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const cookieStore = await cookies();
        const cartId = cookieStore.get(CART_COOKIE)?.value;

        if (!cartId) {
            return new Response(
                JSON.stringify({ ok: true, cart: null }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        const data = await shopifyFetch<CartQueryData>(CART_QUERY, { cartId });

        return new Response(
            JSON.stringify({ ok: true, cart: data.cart }),
            {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }
        );
    } catch (e: any) {
        console.error(e);
        return new Response(
            JSON.stringify({ ok: false, error: e.message ?? "Unknown error" }),
            { status: 500 }
        );
    }
}