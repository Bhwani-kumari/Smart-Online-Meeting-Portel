'use client';

import { SessionProvider } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import FeatureFooter from './FeatureFooter';

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const showFooter = pathname !== '/';

  return (
    <SessionProvider>
      <div className="bg-gray-50 min-h-screen flex flex-col">
        <main className="flex-grow flex flex-col">
          {children}
        </main>
        {showFooter && (
          <div className="mt-10">
            <FeatureFooter />
          </div>
        )}
      </div>
    </SessionProvider>
  );
}