"use client";
import { Provider } from 'react-redux';
import { store } from '@/store';
import { CartProvider } from '@/context/CartContext';
import Header from '@/components/Header';

export default function Providers({ children }) {
	return (
		<CartProvider>
			<Provider store={store}>
				<Header />
				{children}
			</Provider>
		</CartProvider>
	);
}


