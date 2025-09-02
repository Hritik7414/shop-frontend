'use client';

import { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { useRouter } from 'next/navigation';

export default function ProductCard({ product }) {
  const { addToCart } = useContext(CartContext);
  const router = useRouter();

  return (
    <div className="group bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300">
      <div className="relative">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <div className="p-5">
        <h3 className="text-lg font-semibold tracking-tight">{product.name}</h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
        <p className="text-gray-900 font-bold mb-4 text-lg">${product.price.toFixed ? product.price.toFixed(2) : product.price}</p>
        <div className="flex gap-2">
          {/* View Product */}
          <button
            className="flex-1 bg-gray-800 text-white py-2 px-4 rounded-lg hover:bg-gray-900 transition-colors"
            onClick={() => router.push(`/products/${product.id}`)}
          >
            View Product
          </button>

          {/* Add to Cart */}
          <button
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            onClick={() => {
              const firstVariant = product.variants?.[0];
              const color = firstVariant?.color || 'Default';
              const size = firstVariant?.sizes?.[0] || 'One Size';
              addToCart(product, color, size);
            }}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
