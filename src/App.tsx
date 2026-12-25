import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { ScrollToTop } from './components/ScrollToTop';
import { ToastProvider } from './components/Toast';
import { SeriesProvider } from './context/SeriesContext';
import { ArtifactLayout } from './pages/ArtifactLayout';
import { HomePage } from './pages/HomePage';
import { StoriesPage } from './pages/StoriesPage';
import { MemoriesPage } from './pages/MemoriesPage';
import { NotFoundPage } from './pages/NotFoundPage';

function RootRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/artifact/taoding${search}`} replace />;
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/artifact/:slug" element={<ArtifactLayout />}>
          <Route index element={<HomePage />} />
          <Route path="story" element={<StoriesPage />} />
          <Route path="memory" element={<MemoriesPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default function App() {
  const base = import.meta.env.BASE_URL;
  const basename = base === '/' ? undefined : base.replace(/\/$/, '');

  return (
    <AppErrorBoundary>
      <BrowserRouter basename={basename}>
        <ToastProvider>
          <SeriesProvider>
            <AppRoutes />
          </SeriesProvider>
        </ToastProvider>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}
