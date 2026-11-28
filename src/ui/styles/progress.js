/** Shared by progress indicators in the main UI and standalone pages. */
export const PROGRESS_HEIGHT = '4px';
export const PROGRESS_GRADIENT = 'linear-gradient(90deg, #4CAF50, #2196F3)';

/** Card countdown styles shared by the main UI and the browser extension. */
export function getCardProgressStyles() {
	return `    .progress-top {
      height: var(--progress-height);
      background: var(--progress-bg, rgba(0, 0, 0, 0.08));
      border-radius: 0 0 4px 4px;
      overflow: hidden;
      position: absolute;
      top: 0;
      left: var(--radius-lg);
      right: var(--radius-lg);
    }

    .progress-top-fill {
      height: 100%;
      background-color: #16a34a;
      border-radius: inherit;
      transition: width 1s linear, background-color 0.3s ease;
      width: 0%;
    }

    .progress-top-fill[data-state="warning"] {
      background-color: #f59e0b;
    }

    .progress-top-fill[data-state="danger"] {
      background-color: #dc2626;
    }

    [data-theme="dark"] .progress-top-fill {
      background-color: #22c55e;
    }

    [data-theme="dark"] .progress-top-fill[data-state="warning"] {
      background-color: #fbbf24;
    }

    [data-theme="dark"] .progress-top-fill[data-state="danger"] {
      background-color: #ef4444;
    }`;
}
