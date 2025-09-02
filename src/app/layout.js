// app/layout.js
import './globals.css';
import Providers from './providers';

export const metadata = {
  title: 'My Store',
  description: 'An awesome store',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex flex-col">
          <Providers>
            <main className="flex-grow container mx-auto px-4 py-8">
              {children}
            </main>
          </Providers>
        </div>
      </body>
    </html>
  );
}
