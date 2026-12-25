export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollBehaviorPreference(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}
