import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/app.css';
import './styles/lab.css';
import './styles/reference.css';
import App from './App';
import { initialChoice } from './useStudyChoice';

// A bookmark works on Pages and in the standalone HTML, even when offline.
// Consume it once so later reloads return to the user's most recent lesson.
const lesson = location.hash.slice(1);
if (lesson === 'ce-lan' || lesson === 'eft' || lesson === 'cs') {
  initialChoice('scene', lesson === 'ce-lan' ? 'ce-power-bench' : 'conducted-immunity-bench');
  initialChoice('mode', lesson);
  try { history.replaceState(history.state, '', location.pathname + location.search); } catch { /* file: URL */ }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
