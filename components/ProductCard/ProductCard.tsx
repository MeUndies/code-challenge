import Image from 'next/image';

interface ProductCardProps {
  title: string;
  price: string;
  image: string;
  imageAlt?: string;
  onClick?: () => void;
}

export default function ProductCard({
  title,
  price,
  image,
  imageAlt = title,
  onClick
}: ProductCardProps) {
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
          {title}
        </h3>
        <p className="text-lg font-semibold text-gray-900">
          {price}
        </p>
      </div>
    </div>
  );
}