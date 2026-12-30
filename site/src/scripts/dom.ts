export const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector);
export const $$ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
];

/** Makes text safe inside an HTML string. */
export const esc = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const motionOk = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

let timer: ReturnType<typeof setTimeout>;
export function toast(message: string) {
  const el = $('#toast');
  if (!el) return;
  clearTimeout(timer);
  // Re-opening puts it above any dialog opened since.
  if (el.matches(':popover-open')) el.hidePopover();
  el.showPopover();
  el.textContent = message;
  timer = setTimeout(() => el.hidePopover(), 3600);
}

export function openDialog(id: string) {
  const dialog = document.getElementById(id);
  if (!(dialog instanceof HTMLDialogElement) || dialog.open) return;
  $$<HTMLDialogElement>('dialog[open]').forEach((other) => other.close());
  dialog.showModal();
  dialog.dispatchEvent(new CustomEvent('dialog:open'));
}

export function initDialogs() {
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    const opener = target.closest<HTMLElement>('[data-open]');
    if (opener) {
      event.preventDefault();
      openDialog(opener.dataset.open!);
    } else if (target.closest('[data-close]') || (target instanceof HTMLDialogElement && target.open)) {
      // A click on the dialog element itself is a click on its backdrop.
      target.closest('dialog')?.close();
    }
  });
}
