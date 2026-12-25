import { useState } from 'react';
import { Link } from 'react-router-dom';
import { assetPath } from '../utils/assets';

interface BrandProps {
  variant?: 'light' | 'dark' | 'gold' | 'ochre';
  to?: string;
  tagline?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  priority?: boolean;
}

const variantFile: Record<NonNullable<BrandProps['variant']>, string> = {
  light: 'logo-light.png',
  dark: 'logo-dark.png',
  gold: 'logo-gold.png',
  ochre: 'logo-ochre.png',
};

export function Brand({
  variant = 'light',
  to,
  tagline = true,
  className = '',
  size = 'md',
  priority = false,
}: BrandProps) {
  const [failed, setFailed] = useState(false);
  const content = (
    <span className={`brand brand--${variant} brand--${size} ${className}`.trim()}>
      {failed ? (
        <span className="brand__fallback" aria-label="良渚灵韵">
          良渚灵韵
        </span>
      ) : (
        <img
          src={assetPath(`assets/brand/${variantFile[variant]}`)}
          alt="良渚灵韵"
          className="brand__logo"
          width={414}
          height={148}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
      {tagline ? (
        <span className="brand__tagline">
          <span>LIANGZHU</span>
          <span className="brand__tagline-sep">·</span>
          <span>IMPRINTS OF TIME</span>
        </span>
      ) : null}
    </span>
  );

  if (to) {
    return (
      <Link to={to} className="brand-link" aria-label="良渚灵韵 · 返回文物首页">
        {content}
      </Link>
    );
  }
  return content;
}
