import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeriesButton } from './SeriesButton';

interface PageTopBarProps {
  backTo: string;
  title: string;
  english: string;
  seriesLabel: string;
  theme?: 'dark' | 'paper';
}

export function PageTopBar({ backTo, title, english, seriesLabel, theme = 'dark' }: PageTopBarProps) {
  return (
    <header className={`page-bar page-bar--${theme}`}>
      <div className="page-bar__inner">
        <Link to={backTo} className="page-bar__back" aria-label="返回首页">
          <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
          <span>返回首页</span>
        </Link>
        <div className="page-bar__title">
          <span className="page-bar__title-cn">{title}</span>
          <span className="page-bar__title-en">{english}</span>
        </div>
        <SeriesButton label={seriesLabel} theme={theme} />
      </div>
    </header>
  );
}
