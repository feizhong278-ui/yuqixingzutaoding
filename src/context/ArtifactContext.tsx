import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import type { Artifact } from '../types';
import { getArtifact } from '../data/artifacts';
import { bindCard, getBoundCard, sanitizeCardId } from '../services/identity';

export interface ArtifactLinks {
  home: string;
  story: string;
  memory: string;
}

interface ArtifactContextValue {
  artifact: Artifact;
  cardId?: string;
  links: ArtifactLinks;
}

const ArtifactContext = createContext<ArtifactContextValue | null>(null);

function buildPath(slug: string, suffix: string, cardId?: string): string {
  const path = `/artifact/${slug}${suffix}`;
  return cardId ? `${path}?card=${encodeURIComponent(cardId)}` : path;
}

export function ArtifactProvider({ artifact, children }: { artifact: Artifact; children: ReactNode }) {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const queryCard = sanitizeCardId(searchParams.get('card'));
  const activeSlug = slug ?? artifact.slug;

  useEffect(() => {
    if (queryCard) bindCard(activeSlug, queryCard);
  }, [activeSlug, queryCard]);

  const cardId = queryCard ?? getBoundCard(activeSlug);

  const value = useMemo<ArtifactContextValue>(
    () => ({
      artifact,
      cardId,
      links: {
        home: buildPath(activeSlug, '', cardId),
        story: buildPath(activeSlug, '/story', cardId),
        memory: buildPath(activeSlug, '/memory', cardId),
      },
    }),
    [artifact, cardId, activeSlug],
  );

  return <ArtifactContext.Provider value={value}>{children}</ArtifactContext.Provider>;
}

export function useArtifactPage(): ArtifactContextValue {
  const context = useContext(ArtifactContext);
  if (!context) throw new Error('useArtifactPage must be used inside an artifact route');
  return context;
}

export function useArtifactLookup(slug?: string): Artifact | undefined {
  return getArtifact(slug);
}
