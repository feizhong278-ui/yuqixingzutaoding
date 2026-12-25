import { useSeriesDrawer } from '../context/SeriesContext';
import { SquareCircleMark } from './SquareCircleMark';

interface SeriesButtonProps {
  label: string;
  theme?: 'dark' | 'paper';
}

export function SeriesButton({ label, theme = 'dark' }: SeriesButtonProps) {
  const { openSeries } = useSeriesDrawer();
  return (
    <button
      type="button"
      className={`series-button series-button--${theme}`}
      onClick={openSeries}
      aria-label={`打开文物系列，当前 ${label}`}
    >
      <span className="series-button__mark" aria-hidden="true">
        <SquareCircleMark size={17} strokeWidth={1.3} />
      </span>
      <span className="series-button__label">{label}</span>
    </button>
  );
}
