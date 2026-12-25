import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { SeriesDrawer } from '../components/SeriesDrawer';

interface SeriesContextValue {
  openSeries: () => void;
}

const SeriesContext = createContext<SeriesContextValue | null>(null);

export function SeriesProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openSeries = useCallback(() => setOpen(true), []);
  const value = useMemo(() => ({ openSeries }), [openSeries]);

  return (
    <SeriesContext.Provider value={value}>
      {children}
      <SeriesDrawer open={open} onClose={() => setOpen(false)} />
    </SeriesContext.Provider>
  );
}

export function useSeriesDrawer(): SeriesContextValue {
  const context = useContext(SeriesContext);
  if (!context) throw new Error('useSeriesDrawer must be used inside SeriesProvider');
  return context;
}
