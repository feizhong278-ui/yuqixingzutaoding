import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Keeps full-page navigation predictable while leaving tab switching alone. */
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
