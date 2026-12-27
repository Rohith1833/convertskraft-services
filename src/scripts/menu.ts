export {};

const menu = document.getElementById('mobile-menu');
const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
const closeBtn = document.querySelector<HTMLButtonElement>('[data-menu-close]');
const menuLinks = menu?.querySelectorAll<HTMLAnchorElement>('[data-menu-link]');

let lastFocused: HTMLElement | null = null;

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.hasAttribute('hidden') && el.offsetParent !== null);
}

function openMenu() {
  if (!menu || !openBtn) return;
  lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : openBtn;
  menu.hidden = false;
  requestAnimationFrame(() => {
    menu.classList.add('is-open');
  });
  openBtn.setAttribute('aria-expanded', 'true');
  document.body.classList.add('menu-open');
  closeBtn?.focus();
}

function closeMenu(restoreFocus = true) {
  if (!menu || !openBtn || menu.hidden) return;
  menu.classList.remove('is-open');
  openBtn.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');

  const finish = () => {
    if (!menu.classList.contains('is-open')) {
      menu.hidden = true;
    }
  };

  window.setTimeout(finish, 260);

  if (restoreFocus && lastFocused) {
    lastFocused.focus();
  }
}

openBtn?.addEventListener('click', openMenu);
closeBtn?.addEventListener('click', () => closeMenu(true));

menuLinks?.forEach((link) => {
  link.addEventListener('click', () => closeMenu(false));
});

document.addEventListener('keydown', (event) => {
  if (!menu || menu.hidden) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeMenu(true);
    return;
  }

  if (event.key === 'Tab') {
    const focusable = getFocusable(menu);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

// Ensure menu closes automatically when resizing above mobile breakpoint
const mq = window.matchMedia('(min-width: 768px)');
mq.addEventListener('change', (e) => {
  if (e.matches && menu && !menu.hidden) {
    closeMenu(false);
  }
});
