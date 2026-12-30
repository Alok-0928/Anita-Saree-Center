let timer: number | undefined;

/** Shows a short message above everything, open drawers included, and reads it to screen readers. */
export function toast(message: string) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  if (el.matches(':popover-open')) el.hidePopover();
  el.showPopover();
  // A modal dialog makes the rest of the page inert, so announce from inside it when one is open.
  const live = document.querySelector('dialog[open] [data-live]') ?? document.getElementById('live');
  if (live) live.textContent = message;
  clearTimeout(timer);
  timer = window.setTimeout(() => el.isConnected && el.hidePopover(), 4000);
}

/** Buttons that only explain what the live site would do: data-demo="message" */
export function initDemoButtons() {
  document.addEventListener('click', (event) => {
    const message = (event.target as Element).closest<HTMLElement>('[data-demo]')?.dataset.demo;
    if (message) toast(message);
  });
}
