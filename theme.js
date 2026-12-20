// theme.js: light (cream) or dark (navy) pages. Follows the device until the
// visitor uses the button, then remembers their choice in this browser only.
// Loaded in <head> before the stylesheet paints, so pages never flash.
{
  const root = document.documentElement;
  const device = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
  let button;

  const apply = () => {
    const theme = saved() || root.dataset.chosen || (device.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#161B33' : '#F5F3EE';
    if (button) button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light' : 'Switch to dark');
  };

  apply();
  device.addEventListener('change', apply);
  addEventListener('storage', apply);

  // The button is added here, so it never shows where it couldn't work.
  addEventListener('DOMContentLoaded', () => {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme';
    button.innerHTML = '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5"/></svg>';
    button.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.chosen = next;
      try { localStorage.setItem('theme', next); } catch {}
      apply();
    });
    document.querySelector('.nav').append(button);
    apply();
  });
}
