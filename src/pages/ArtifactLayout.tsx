import { Outlet, useParams } from 'react-router-dom';
import { getArtifact } from '../data/artifacts';
import { ArtifactProvider } from '../context/ArtifactContext';
import { NotFoundPage } from './NotFoundPage';

export function ArtifactLayout() {
  const { slug } = useParams<{ slug: string }>();
  const artifact = slug ? getArtifact(slug) : undefined;
  if (!artifact) return <NotFoundPage />;
  return (
    <ArtifactProvider artifact={artifact}>
      <Outlet />
    </ArtifactProvider>
  );
}
