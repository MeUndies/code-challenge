'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ShopifyProduct } from '@/types/shopify';
import { formatPrice, formatPriceRange } from '@/lib/currency';

interface ProductModalProps {
  product: ShopifyProduct | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductModal({ product, isOpen, onClose }: ProductModalProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const images = product.images?.edges?.map(edge => edge.node) || [];
  const currentImage = images[selectedImageIndex] || product.featuredImage;
  const price = product.priceRange?.minVariantPrice?.amount && product.priceRange?.maxVariantPrice?.amount
    ? formatPriceRange(
        product.priceRange.minVariantPrice.amount,
        product.priceRange.maxVariantPrice.amount,
        product.priceRange.minVariantPrice.currencyCode
      )
    : 'Price unavailable';

  const compareAtPrice = product.compareAtPriceRange?.minVariantPrice &&
    product.priceRange?.minVariantPrice && (
    parseFloat(product.compareAtPriceRange.minVariantPrice.amount) >
    parseFloat(product.priceRange.minVariantPrice.amount)
  ) ? formatPrice(
    product.compareAtPriceRange.minVariantPrice.amount,
    product.compareAtPriceRange.minVariantPrice.currencyCode
  ) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-secondaryB/90 bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-secondaryB shadow-lg hover:bg-gray-50 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
              {currentImage && (
                <Image
                  src={currentImage.url}
                  alt={currentImage.altText || product.title}
                  width={500}
                  height={500}
                  className="h-full w-full object-cover object-center"
                />
              )}
            </div>

            {images.length > 1 && (
              <div className="flex space-x-2 overflow-x-auto">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${index === selectedImageIndex ? 'border-gray-900' : 'border-gray-200'
                      }`}
                  >
                    <Image
                      src={image.url}
                      alt={image.altText || `${product.title} ${index + 1}`}
                      width={64}
                      height={64}
                      className="h-full w-full object-cover object-center"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {product.title}
              </h1>

              <div className="flex items-center space-x-2 mb-4">
                <span className="text-2xl font-bold text-gray-900">
                  {price}
                </span>
                {compareAtPrice && (
                  <span className="text-lg text-gray-500 line-through">
                    {compareAtPrice}
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-4 text-sm">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${product.availableForSale
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
                  }`}>
                  {product.availableForSale ? 'In Stock' : 'Out of Stock'}
                </span>

                {product.productType && (
                  <span className="text-gray-500">
                    {product.productType}
                  </span>
                )}
              </div>
            </div>

            {product.description && (
              <div className="prose prose-sm max-w-none">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <div
                  className="text-gray-700 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              </div>
            )}

            {product.variants?.edges && product.variants.edges.length > 1 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Variants</h3>
                <div className="space-y-2">
                  {product.variants.edges.map(({ node: variant }) => (
                    <div
                      key={variant.id}
                      className="flex justify-between items-center p-3 border rounded-lg"
                    >
                      <span className="text-sm font-medium">{variant.title}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-semibold">
                          {formatPrice(variant.price.amount, variant.price.currencyCode)}
                        </span>
                        {variant.compareAtPrice && (
                          <span className="text-xs text-gray-500 line-through">
                            {formatPrice(variant.compareAtPrice.amount, variant.compareAtPrice.currencyCode)}
                          </span>
                        )}
                        <span className={`text-xs px-2 py-1 rounded-full ${variant.availableForSale
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                          }`}>
                          {variant.availableForSale ? 'Available' : 'Sold Out'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {product.tags && product.tags.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t">
              <button
                className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors ${product.availableForSale
                  ? 'bg-secondaryB text-gray-900 hover:bg-secondaryD border border-secondaryD'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                disabled={!product.availableForSale}
              >
                {product.availableForSale ? 'Add to Cart' : 'Out of Stock'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}