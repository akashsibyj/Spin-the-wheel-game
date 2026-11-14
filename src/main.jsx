import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { STORAGE_KEY } from './hooks/useGameState.js';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary storageKeys={[STORAGE_KEY, 'ecsw:sound']}>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
