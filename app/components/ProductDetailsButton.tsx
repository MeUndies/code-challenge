"use client";

import { useState } from "react";
import { ProductSearchResults, ProductVariant } from "../lib/shopify";
import { Modal } from "./Modal";
import { AddToCartButton } from "./AddToCartButton";

type Product = ProductSearchResults["products"][number];

type Props = {
  product: Product;
};

export function ProductDetailsButton({ product }: Props) {
    const initialVariant: ProductVariant | null = product.variants && product.variants.length > 0 ? product.variants[0] : null;
    const showVariantSelector = product.variants && product.variants.length > 1;

    const [open, setOpen] = useState(false);
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(initialVariant);

    const displayPrice = selectedVariant?.price ?? product.price ?? "Price unavailable";

    function handleVariantChange(e: React.ChangeEvent<HTMLSelectElement>) {
        const val = e.target.value || null;
        const variant = product.variants.find((v) => v.id === val) ?? null;

        setSelectedVariant(variant);
    }

    const variantIdForCart = selectedVariant?.id ?? product.variantId ?? null;

    return(
        <>
            <button type="button" onClick={() => setOpen(true)} className="text-xs text-purple-400 hover:text-purple-300 cursor-pointer">
                Details
            </button>

            <Modal open={open} onClose={() => setOpen(false)} title={product.title}>
                <div className="flex flex-col gap-4">
                    <div className="flex gap-4">
                        <div className="w-32 h-32 rounded-md bg-slate-800 flex-shrink-0 overflow-hidden">
                            {product.imageUrl ? (
                                <img src={product.imageUrl} alt={product.title} className="h-full w-full object-cover" />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                                    No image
                                </div>
                            )}
                        </div>

                        <div className="flex-1">
                            <h2 className="text-base font-semibold text-slate-100">
                                {product.title}
                            </h2>
                            <p className="mt-1 text-sm text-slate-300">
                                {displayPrice}
                            </p>
                        </div>
                    </div>

                    {product?.description && (
                        <div className="text-sm text-slate-300 whitespace-pre-line">
                            {product.description}
                        </div> 
                    )}

                    {!product?.description && (
                        <p className="text-xs text-slate-500">
                            No description available.
                        </p>
                    )}

                    {showVariantSelector && (
                        <div className="flex flex-col gap-1">
                            <label className="text-xs text-slate-400">
                                Choose variant
                            </label>
                            <select value={selectedVariant?.id ?? ""} onChange={handleVariantChange} className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100">
                                {product.variants.map((variant) => (
                                    <option key={variant.id} value={variant.id}>{variant.title}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <AddToCartButton variantId={variantIdForCart} />
                    </div>
                </div>
            </Modal>
        </>
    )
}