"use client";
import { useContext, useMemo } from 'react';
import { CartContext } from '@/context/CartContext';

export default function CartPage() {
	const { cartItems, removeFromCart, clearCart } = useContext(CartContext);
	const total = useMemo(() => cartItems.reduce((sum, i) => sum + (Number(i.price) * (i.quantity ?? 1)), 0), [cartItems]);

	return (
		<div className="max-w-4xl mx-auto">
			<h1 className="text-3xl font-bold mb-6">Your Cart</h1>
			{cartItems.length === 0 ? (
				<div className="p-8 text-center text-gray-600 border border-dashed rounded-2xl">Your cart is empty.</div>
			) : (
				<div className="grid md:grid-cols-3 gap-6">
					<div className="md:col-span-2 space-y-4">
						{cartItems.map((item) => (
							<div key={item.id} className="flex items-center gap-4 bg-white rounded-xl shadow p-4 border border-gray-100">
								<img src={item.imageUrl} alt={item.name} className="w-16 h-16 rounded object-cover" />
								<div className="flex-1">
									<div className="font-medium">{item.name}</div>
									<div className="text-sm text-gray-600">{item.color} • {item.size}</div>
								</div>
								<div className="text-sm font-semibold mr-4">${(Number(item.price)).toFixed(2)}</div>
								<button className="text-red-600 hover:underline" onClick={() => removeFromCart(item.id)}>Remove</button>
							</div>
						))}
					</div>
					<div className="bg-white rounded-xl shadow p-4 h-fit border border-gray-100">
						<div className="flex justify-between mb-2">
							<span className="text-gray-600">Subtotal</span>
							<span className="font-semibold">${total.toFixed(2)}</span>
						</div>
						<button className="w-full mt-4 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700">Checkout</button>
						<button className="w-full mt-2 text-sm text-gray-600 hover:underline" onClick={clearCart}>Clear Cart</button>
					</div>
				</div>
			)}
		</div>
	);
}


