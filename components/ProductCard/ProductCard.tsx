import Image from 'next/image';
import { memo, useMemo } from 'react';
import { ShopifyProduct } from '@/types/shopify';
import { formatPrice } from '@/lib/currency';

interface ProductCardProps {
  product: ShopifyProduct;
  onClick?: () => void;
}

function ProductCard({
  product,
  onClick
}: ProductCardProps) {
  const image = product.featuredImage?.url || '/placeholder-image.jpg';
  const imageAlt = product.featuredImage?.altText || product.title;

  const price = useMemo(() => formatPrice(
    product.priceRange.minVariantPrice.amount,
    product.priceRange.minVariantPrice.currencyCode
  ), [
    product.priceRange.minVariantPrice.amount,
    product.priceRange.minVariantPrice.currencyCode
  ]);

  return (
    <div
      className="group cursor-pointer bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200"
      onClick={onClick}
    >
      <div className="aspect-square overflow-hidden rounded-t-lg bg-gray-100">
        <Image
          src={image}
          alt={imageAlt}
          width={300}
          height={300}
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-200"
        />
      </div>

      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-2">
          {product.title}
        </h3>
        <p className="text-lg font-semibold text-gray-900">
          {price}
        </p>
      </div>
    </div>
  );
}

export default memo(ProductCard);