/* THEME CONTROLLER | Điều khiển giao diện sáng và tối */
(() => {
  'use strict';

  const STORAGE_KEY = 'antam-theme';
  const root = document.documentElement;
  let savedTheme = null;

  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);
    if (storedValue === 'light' || storedValue === 'dark') {
      savedTheme = storedValue;
    } else if (storedValue !== null) {
      console.warn('Giá trị giao diện đã lưu không hợp lệ; sẽ dùng cài đặt của thiết bị.');
    }
  } catch (error) {
    console.error('Không thể đọc lựa chọn giao diện đã lưu.', error);
  }

  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = savedTheme || (systemPrefersDark ? 'dark' : 'light');

  function applyTheme(theme, shouldSave) {
    root.dataset.theme = theme;

    const nextLabel = theme === 'dark'
      ? 'Chuyển sang giao diện sáng'
      : 'Chuyển sang giao diện tối';

    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.setAttribute('aria-label', nextLabel);
      button.setAttribute('title', nextLabel);
      button.setAttribute('aria-pressed', String(theme === 'dark'));
    });

    if (shouldSave) {
      try {
        window.localStorage.setItem(STORAGE_KEY, theme);
      } catch (error) {
        console.error('Không thể lưu lựa chọn giao diện; thay đổi chỉ áp dụng cho trang hiện tại.', error);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.getElementById('navbar');
    const mobileBackdrop = document.getElementById('mobile-backdrop');
    const mobileDrawer = document.getElementById('mobile-drawer');

    if (navbar && mobileBackdrop && mobileDrawer) {
      const syncMobileMenuPosition = () => {
        root.style.setProperty('--mobile-menu-top', `${navbar.getBoundingClientRect().bottom}px`);
      };

      syncMobileMenuPosition();
      window.addEventListener('resize', syncMobileMenuPosition, { passive: true });

      if ('ResizeObserver' in window) {
        const navbarObserver = new ResizeObserver(syncMobileMenuPosition);
        navbarObserver.observe(navbar, { box: 'border-box' });
      }

      navbar.addEventListener('transitionend', event => {
        if (event.target === navbar) {
          syncMobileMenuPosition();
        }
      });
    }

    const toggleButtons = document.querySelectorAll('[data-theme-toggle]');
    if (toggleButtons.length === 0) {
      console.error('Không tìm thấy nút chuyển giao diện trên trang.');
      return;
    }

    applyTheme(root.dataset.theme, false);

    toggleButtons.forEach(button => {
      button.addEventListener('click', () => {
        const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme, true);
      });
    });
  });
})();
