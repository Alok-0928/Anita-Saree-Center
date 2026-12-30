import { pauseScroll, resumeScroll } from './motion';

export function openDialog(dialog: HTMLDialogElement) {
  if (dialog.open) return;
  const root = document.documentElement;
  root.style.setProperty('--scrollbar', `${innerWidth - root.clientWidth}px`);
  dialog.showModal();
  pauseScroll();
}

/**
 * Wires every [data-open="dialogId"] button to its <dialog>.
 * The browser supplies the focus trap, Escape and focus return.
 * Everything is delegated, so it keeps working across page transitions.
 */
export function initOverlays() {
  document.addEventListener('close', resumeScroll, { capture: true });

  document.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (target instanceof HTMLDialogElement) target.close(); // the backdrop
    else if (target.closest('[data-close]')) target.closest('dialog')?.close();

    const id = target.closest<HTMLElement>('[data-open]')?.dataset.open;
    const dialog = id && document.getElementById(id);
    if (dialog instanceof HTMLDialogElement) openDialog(dialog);
  });

  // The phone menu has no place on desktop: close it if the window grows.
  matchMedia('(min-width: 64rem)').addEventListener('change', (event) => {
    const menu = document.getElementById('menu');
    if (event.matches && menu instanceof HTMLDialogElement) menu.close();
  });
}
