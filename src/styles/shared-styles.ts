

import { css } from 'lit';


export const themeStyles = css`
  :host {
    --color-bg: #0a0e17;
    --color-surface: #131722;
    --color-surface-hover: #1a1f2e;
    --color-border: #1e2330;
    --color-text: #d1d4dc;
    --color-text-muted: #787b86;
    --color-text-bright: #ffffff;
    --color-up: #26a69a;
    --color-up-bg: rgba(38, 166, 154, 0.1);
    --color-up-flash: rgba(38, 166, 154, 0.3);
    --color-down: #ef5350;
    --color-down-bg: rgba(239, 83, 80, 0.1);
    --color-down-flash: rgba(239, 83, 80, 0.3);
    --color-accent: #2962ff;
    --color-accent-hover: #1e53e5;
    --font-mono: 'SF Mono', 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
    --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    --radius: 6px;
    --transition: 150ms ease;
  }
`;

export const buttonStyles = css`
  button {
    font-family: var(--font-sans);
    font-size: 0.8rem;
    font-weight: 500;
    padding: 6px 14px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    background: var(--color-surface);
    color: var(--color-text);
    cursor: pointer;
    transition: all var(--transition);
    user-select: none;
  }

  button:hover {
    background: var(--color-surface-hover);
    border-color: var(--color-accent);
    color: var(--color-text-bright);
  }

  button:active {
    transform: scale(0.97);
  }

  button.primary {
    background: var(--color-accent);
    border-color: var(--color-accent);
    color: white;
  }

  button.primary:hover {
    background: var(--color-accent-hover);
  }

  button.active {
    background: var(--color-accent);
    border-color: var(--color-accent);
    color: white;
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;


export const flashAnimations = css`
  @keyframes flash-up {
    0% { background-color: var(--color-up-flash); }
    100% { background-color: transparent; }
  }

  @keyframes flash-down {
    0% { background-color: var(--color-down-flash); }
    100% { background-color: transparent; }
  }
`;
