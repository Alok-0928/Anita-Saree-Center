let count = 0;

/** Copies a saree's thumbnail out of the search panel, so photos and drawings have one source. */
export function thumbHtml(slug: string) {
  const html = document.querySelector(`[data-thumb="${slug}"]`)?.innerHTML ?? '';
  // Pattern ids must stay unique, or a copy would point at a hidden original.
  const copy = count++;
  return html.replace(/weave-\d+/g, (id) => `${id}-copy${copy}`);
}
