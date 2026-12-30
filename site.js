(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const theme = $('#theme');
  const main = $('#main');

  // Keep the browser chrome and the accessible label in sync with the active theme.
  function updateTheme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    theme.title = dark ? '切换到浅色模式' : '切换到深色模式';
    theme.setAttribute('aria-label', theme.title);
    $('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
  }
  theme.addEventListener('click', () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('dz-theme', root.dataset.theme); } catch {}
    updateTheme();
  });
  updateTheme();
  $('#year').textContent = new Date().getFullYear();
  $('#to-top')?.addEventListener('click', () => {
    $('.brand').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  $('.skip').addEventListener('click', event => {
    event.preventDefault();
    main.focus();
  });

  const copy = $('#copy-email');
  if (!copy) return;
  const status = $('#copy-status');
  const email = $('.email span');
  let timer;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      copy.classList.add('copied');
      status.textContent = '邮箱已复制';
    } catch {
      // Local files or a blocked clipboard can still offer a selectable address.
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(email);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = '已选中，请手动复制';
    }
    timer = setTimeout(() => {
      status.textContent = '';
      copy.classList.remove('copied');
    }, 2200);
  });
})();
