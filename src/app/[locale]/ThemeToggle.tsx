'use client';

import {Icon} from './Icon';

// The theme lives on <html data-theme>, so CSS picks the icon and there is no state to hydrate.
export function ThemeToggle({label}: {label: string}) {
  return <button className="theme-toggle" type="button" aria-label={label} title={label} onClick={() => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
  }}>
    <Icon name="sun" className="to-light"/><Icon name="moon" className="to-dark"/>
  </button>;
}
