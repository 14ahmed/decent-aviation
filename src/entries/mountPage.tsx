import React from 'react';
import { createRoot } from 'react-dom/client';
import App, { PageKey } from '../App.tsx';
import '../index.css';

export function mountPage(key: PageKey, element: React.ReactNode): void {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;
  createRoot(rootEl).render(<App eagerPage={{ key, element }} />);
}
