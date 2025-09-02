'use client';

// components/Header.js
import React, { useContext } from 'react';
import Link from 'next/link';
import { CartContext } from '../context/CartContext'; // Import CartContext

const Header = () => {
  const { cartItems } = useContext(CartContext); // Get cartItems from context

  // Calculate total items in cart
  const totalItemsInCart = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  return (
    <header className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-md py-4 px-6 flex justify-between items-center rounded-2xl m-4">
      <div className="text-2xl font-bold tracking-tight">MyStore</div>
      <nav>
        <ul className="flex space-x-6 items-center">
          <li>
            <a
              href="/"
              className="/text-gray-700 text-white/90 hover:text-white font-medium transition-colors"
            >
              Home
            </a>
          </li>
          <li>
            <a
              href="/products/1"
              className="/text-gray-700 text-white/90 hover:text-white font-medium transition-colors"
            >
              Product 1
            </a>
          </li>
          <li>
            <a
              href="/products/2"
              className="/text-gray-700 text-white/90 hover:text-white font-medium transition-colors"
            >
              Product 2
            </a>
          </li>
          <li className="relative">
            {/* Cart Icon - Displays static '0' items. Candidate needs to make this dynamic. */}
            <Link href="/cart" className="block relative">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7 text-white cursor-pointer hover:scale-105 transition-transform"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a 2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span className="absolute -top-2 -right-2 bg-white text-blue-700 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow">
                {totalItemsInCart}
              </span>
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;
