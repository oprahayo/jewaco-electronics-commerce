import { lazy, Suspense } from 'react';
import { createBrowserRouter, Outlet } from "react-router";
import { RouterProvider } from "react-router/dom";
import AiroErrorBoundary from '../export-plugins/AiroErrorBoundary';
import CookieBannerErrorBoundary from '@/components/CookieBannerErrorBoundary';
import RootLayout from './layouts/RootLayout';
import Spinner from './components/Spinner';
import FlashScreen from './components/jewaco/FlashScreen';
import FaviconLoader from './components/jewaco/FaviconLoader';
import PWAInstallPrompt from './components/jewaco/PWAInstallPrompt';
import PWATestBanner from './components/jewaco/PWATestBanner';
import { routes } from './routes';
const CookieBanner = lazy(() => import('@/components/CookieBanner').catch(error => {
  console.warn('Failed to load CookieBanner:', error);
  return {
    default: () => null
  };
}));
const SpinnerFallback = () => <div className="flex justify-center py-8 h-screen items-center">
    <Spinner />
  </div>;

// Create router with layout wrapper
const router = createBrowserRouter([{
  path: '/',
  element: import.meta.env.MODE === 'development' ? <AiroErrorBoundary>
        <Suspense fallback={<SpinnerFallback />}>
          <RootLayout>
            <Outlet />
          </RootLayout>
        </Suspense>
      </AiroErrorBoundary> : <Suspense fallback={<SpinnerFallback />}>
        <RootLayout>
          <Outlet />
        </RootLayout>
      </Suspense>,
  children: routes
}]);
export default function App() {
  return <>
      <FlashScreen />
      <FaviconLoader />
      <PWATestBanner />
      <PWAInstallPrompt />
      <RouterProvider router={router} />
      <CookieBannerErrorBoundary>
        <Suspense fallback={null}>
          <CookieBanner />
        </Suspense>
      </CookieBannerErrorBoundary>
    </>;
}
