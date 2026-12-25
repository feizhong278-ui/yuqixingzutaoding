import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/noto-serif-sc';
import '@fontsource-variable/noto-sans-sc';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/shared.css';
import './styles/home.css';
import './styles/story.css';
import './styles/media.css';
import './styles/memories.css';
import './styles/letter.css';
import './styles/typography.css';
import App from './App';
import { assetPath } from './utils/assets';

function installDesignEnvironment() {
  const root = document.documentElement;
  root.lang = 'zh-CN';
  root.style.setProperty('--texture-grain-image', `url("${assetPath('assets/textures/grain.jpg')}")`);
  root.style.setProperty('--texture-paper-image', `url("${assetPath('assets/textures/paper.webp')}")`);
  root.style.setProperty('--texture-earth-image', `url("${assetPath('assets/textures/earth.webp')}")`);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const navigatorWithMemory = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const limitedCpu = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
  const limitedMemory = typeof navigatorWithMemory.deviceMemory === 'number' && navigatorWithMemory.deviceMemory <= 4;
  const saveData = navigatorWithMemory.connection?.saveData === true;
  if (reduce || limitedCpu || limitedMemory || saveData) {
    root.dataset.lowPower = 'true';
  }
  if (reduce) root.dataset.reducedMotion = 'true';
}

installDesignEnvironment();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
