import { useEffect, useRef, useState } from 'react';
import type { Artifact } from '../types';
import { Dialog } from './Dialog';
import { Brand } from './Brand';
import { hasPlayedIntro, markIntroPlayed } from '../services/identity';

/**
 * A 1.5-second brand overture: the square-circle geometry draws itself,
 * then the wordmark and a faint artifact emerge. Shown once per session.
 */
export function HomeIntro({ artifact }: { artifact: Artifact }) {
  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [open, setOpen] = useState(() => !reducedMotion && !hasPlayedIntro());
  const timers = useRef<number[]>([]);

  const finish = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    markIntroPlayed();
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    markIntroPlayed();
    timers.current.push(window.setTimeout(() => setOpen(false), 1450));
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
      timers.current = [];
    };
  }, [open]);

  useEffect(() => {
    if (reducedMotion) markIntroPlayed();
  }, [reducedMotion]);

  if (!open) return null;

  return (
    <Dialog
      open={open}
      onClose={finish}
      variant="lightbox"
      label="良渚灵韵 · 鱼鳍形足陶鼎品牌开场"
      className="home-intro-dialog"
      showClose={false}
    >
      <div className="intro">
        <div className="intro__glow" aria-hidden="true" />
        <svg className="intro__geometry" viewBox="0 0 260 260" fill="none" aria-hidden="true">
          <rect x="20" y="20" width="220" height="220" pathLength="1" />
          <rect x="62" y="62" width="136" height="136" pathLength="1" />
          <circle cx="130" cy="130" r="76" pathLength="1" />
          <circle cx="130" cy="130" r="28" pathLength="1" />
          <path d="M130 20v34M130 206v34M20 130h42M198 130h42" pathLength="1" />
        </svg>
        <img className="intro__object" src={artifact.visual.src} alt="" aria-hidden="true" />
        <div className="intro__lockup">
          <Brand variant="light" size="lg" tagline={false} priority />
          <p className="intro__product">时光印记</p>
        </div>
        <p className="intro__line">一器藏千年，一念存时光</p>
        <button type="button" className="intro__skip" onClick={finish} autoFocus>
          跳过
        </button>
      </div>
    </Dialog>
  );
}
