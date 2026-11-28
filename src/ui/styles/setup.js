/** Fluent 2 presentation for the standalone first-time setup form. */
export function getSetupStyles() {
	return `
    :root {
      --setup-bg: #fafafa;
      --setup-surface: #ffffff;
      --setup-hover: #f0f0f0;
      --setup-text: #242424;
      --setup-muted: #616161;
      --setup-line: #e0e0e0;
      --setup-stroke: #d1d1d1;
      --setup-brand: #0f6cbd;
      --setup-danger: #b10e1c;
      --setup-danger-bg: #fdf3f4;
      --setup-warning: #8a3707;
      --setup-success: #107c10;
      --setup-success-bg: #f1faf1;
      --setup-strength-track: #e5e7eb;
      --setup-strength-weak: #dc2626;
      --setup-strength-medium: #f59e0b;
      --setup-strength-strong: #16a34a;
      --setup-shadow: 0 2px 4px #0000000a, 0 0 2px #0000000a;
      color-scheme: light;
    }
    [data-theme="dark"] {
      --setup-bg: #1f1f1f;
      --setup-surface: #292929;
      --setup-hover: #383838;
      --setup-text: #ffffff;
      --setup-muted: #bdbdbd;
      --setup-line: #424242;
      --setup-stroke: #666666;
      --setup-brand: #62abf5;
      --setup-danger: #ff9a9f;
      --setup-danger-bg: #3b2529;
      --setup-warning: #f5b894;
      --setup-success: #9ad29a;
      --setup-success-bg: #233323;
      --setup-strength-track: #3f3f46;
      --setup-strength-weak: #f87171;
      --setup-strength-medium: #fbbf24;
      --setup-strength-strong: #4ade80;
      --setup-shadow: 0 2px 4px #00000020;
      color-scheme: dark;
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      min-height: 100vh;
      min-height: 100dvh;
      display: flex;
      padding: 24px;
      background: var(--setup-bg);
      color: var(--setup-text);
      font: 14px/20px 'Segoe UI Variable Text', 'Segoe UI', 'Microsoft YaHei', sans-serif;
    }
    .setup-container {
      width: 100%;
      max-width: 440px;
      margin: auto;
      padding: 24px;
      background: var(--setup-surface);
      border: 1px solid var(--setup-line);
      border-radius: 8px;
      box-shadow: var(--setup-shadow);
    }
    .setup-header { text-align: left; margin-bottom: 24px; }
    .setup-header-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
    .setup-icon { display: flex; color: var(--setup-brand); }
    .setup-icon .dialog-icon { width: 24px; height: 24px; }
    .setup-lang-select {
      background: var(--setup-surface);
      color: var(--setup-muted);
      border: 1px solid var(--setup-stroke);
      border-radius: 4px;
      padding: 4px 8px;
      font-size: 12px;
      line-height: 16px;
      outline: none;
      cursor: pointer;
    }
    .setup-lang-select:hover { color: var(--setup-text); border-color: var(--setup-brand); }
    .setup-lang-select:focus { border-color: var(--setup-brand); box-shadow: inset 0 0 0 1px var(--setup-brand); }
    .setup-title { font-size: 20px; font-weight: 600; line-height: 28px; margin-bottom: 8px; }
    .setup-description { color: var(--setup-muted); }
    .security-notice, .insecure-warning, .error-message, .success-message {
      padding: 12px;
      margin-bottom: 20px;
      border: 1px solid var(--setup-line);
      border-radius: 4px;
      font-size: 12px;
      line-height: 18px;
      overflow-wrap: anywhere;
    }
    .security-notice { background: var(--setup-bg); color: var(--setup-muted); }
    .security-notice strong, .insecure-warning strong { display: block; font-size: 14px; font-weight: 600; line-height: 20px; margin-bottom: 4px; }
    .security-notice strong { color: var(--setup-text); }
    .insecure-warning, .error-message { background: var(--setup-danger-bg); color: var(--setup-danger); border-left: 3px solid var(--setup-danger); }
    .success-message { background: var(--setup-success-bg); color: var(--setup-success); border-left: 3px solid var(--setup-success); }
    .error-message, .success-message { display: none; font-size: 14px; line-height: 20px; }
    .form-group { margin-bottom: 20px; }
    .form-label { display: block; font-weight: 600; margin-bottom: 6px; }
    .password-input-wrapper { position: relative; }
    .form-input {
      width: 100%;
      min-width: 0;
      min-height: 40px;
      padding: 8px 48px 8px 12px;
      border: 1px solid var(--setup-stroke);
      border-bottom-color: #8a8a8a;
      border-radius: 4px;
      background: var(--setup-surface);
      color: var(--setup-text);
      font: inherit;
    }
    .form-input::placeholder { color: var(--setup-muted); opacity: 1; }
    .form-input:focus { border-color: var(--setup-brand); box-shadow: inset 0 -1px var(--setup-brand); }
    .toggle-password {
      position: absolute;
      inset: 0 0 0 auto;
      display: grid;
      place-items: center;
      width: 40px;
      padding: 8px;
      border: 0;
      border-radius: 4px;
      background: transparent;
      color: var(--setup-muted);
      cursor: pointer;
    }
    .toggle-password:hover { background: var(--setup-hover); color: var(--setup-text); }
    .password-requirements { margin-top: 8px; font-size: 12px; line-height: 18px; color: var(--setup-muted); }
    .password-requirements strong { font-weight: 600; color: var(--setup-text); }
    .password-requirements ul { list-style: none; padding-left: 0; margin-top: 6px; display: grid; gap: 4px; }
    .password-requirements li { display: flex; align-items: center; gap: 8px; padding: 2px 0; color: var(--setup-muted); transition: color .16s ease; }
    .password-requirements li::before {
      content: '';
      width: 14px;
      height: 14px;
      flex: 0 0 14px;
      border-radius: 50%;
      border: 1.5px solid var(--setup-stroke);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      font-weight: 700;
      line-height: 1;
      transition: background-color .16s ease, border-color .16s ease, color .16s ease;
    }
    .password-requirements li.met { color: var(--setup-strength-strong); font-weight: 500; }
    .password-requirements li.met::before { content: '✓'; background: var(--setup-strength-strong); border-color: var(--setup-strength-strong); color: #ffffff; }
    [data-theme="dark"] .password-requirements li.met::before { color: #0f172a; }
    .confirm-feedback { margin-top: 6px; font-size: 12px; line-height: 18px; min-height: 18px; color: var(--setup-danger); display: none; }
    .confirm-feedback.show { display: block; }
    .password-strength { margin-top: 10px; height: 8px; background: var(--setup-strength-track); border-radius: 999px; overflow: hidden; }
    .password-strength-bar { height: 100%; width: 0; border-radius: inherit; transition: width .2s ease, background-color .2s ease; }
    .strength-weak { background: var(--setup-strength-weak); width: 33%; }
    .strength-medium { background: var(--setup-strength-medium); width: 66%; }
    .strength-strong { background: var(--setup-strength-strong); width: 100%; }
    .submit-button { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 36px; padding: 6px 16px; border: 1px solid #0f6cbd; border-radius: 4px; background: #0f6cbd; color: #ffffff; font: inherit; font-weight: 600; cursor: pointer; }
    .submit-button:hover { background: #115ea3; border-color: #115ea3; }
    .submit-button:disabled { background: var(--setup-hover); border-color: var(--setup-line); color: var(--setup-muted); cursor: not-allowed; }
    :is(button, input):focus-visible { outline: 2px solid var(--setup-brand); outline-offset: 2px; }
    .loading-spinner { width: 16px; height: 16px; border: 2px solid var(--setup-stroke); border-top-color: currentColor; border-radius: 50%; animation: spin .8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 600px) {
      body { padding: 16px; }
      .setup-container { padding: 20px; }
      .form-input { min-height: 44px; font-size: 16px; }
      .toggle-password { width: 44px; }
      .submit-button { min-height: 44px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .password-strength-bar, .password-requirements li, .password-requirements li::before { transition: none; }
      .loading-spinner { animation: none; }
    }
  `;
}
