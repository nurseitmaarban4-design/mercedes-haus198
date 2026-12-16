import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Header } from '@/widgets/Header';
import { Footer } from '@/widgets/Footer';
import { SmoothScroll } from './SmoothScroll';
import { RouteTransition } from './RouteTransition';
import HomePage from '@/pages/HomePage';

const CarPage = lazy(() => import('@/pages/CarPage'));
const EngineeringPage = lazy(() => import('@/pages/EngineeringPage'));
const RestorationPage = lazy(() => import('@/pages/RestorationPage'));
const ShowroomPage = lazy(() => import('@/pages/ShowroomPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function Layout() {
  return (
    <SmoothScroll>
      <Header />
      <main id="main">
        <RouteTransition>
          {/* A blank, full-height fallback: no artificial loading screens, no layout jump. */}
          <Suspense fallback={<div className="min-h-svh" />}>
            <Outlet />
          </Suspense>
        </RouteTransition>
      </main>
      <Footer />
    </SmoothScroll>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="car" element={<CarPage />} />
          <Route path="collection/*" element={<Navigate to="/car" replace />} />
          <Route path="engineering" element={<EngineeringPage />} />
          <Route path="restoration" element={<RestorationPage />} />
          <Route path="showroom" element={<ShowroomPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
