import type { AddonId } from '../data/addons';
import { getSaree } from '../data/sarees';
import { addToBag, bagTotals, getWishlist, isSaved, toggleSaved } from './store';
import { toast } from './toast';

/** Brings badges and heart buttons in line with the store. */
export function syncShop(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-wish]').forEach((button) => {
    button.setAttribute('aria-pressed', String(isSaved(button.dataset.wish!)));
  });
  const counts = { bag: bagTotals().count, wishlist: getWishlist().length };
  for (const [name, count] of Object.entries(counts)) {
    document.querySelectorAll<HTMLElement>(`[data-count="${name}"]`).forEach((badge) => {
      if (badge.textContent === String(count)) return;
      badge.textContent = String(count);
      badge.classList.remove('is-pop');
      void badge.offsetWidth; // restart the animation
      badge.classList.add('is-pop');
    });
  }
}

function showAdded(button: HTMLElement) {
  if (button.classList.contains('is-added')) return;
  const label = button.innerHTML;
  button.classList.add('is-added');
  button.textContent = 'Added';
  setTimeout(() => {
    button.classList.remove('is-added');
    button.innerHTML = label;
  }, 1800);
}

/** Add to bag: data-add="slug", with optional data-quantity and data-addons="blouse,gift". */
export function initShopActions() {
  document.addEventListener('store:change', () => syncShop());
  document.addEventListener('click', (event) => {
    const target = event.target as Element;

    const add = target.closest<HTMLElement>('[data-add]');
    if (add) {
      const { add: slug, quantity, addons } = add.dataset;
      const chosen = (addons ? addons.split(',') : []) as AddonId[];
      addToBag(slug!, Number(quantity ?? 1), chosen);
      showAdded(add);
      toast(`${getSaree(slug!).name} added to your bag`);
    }

    const wish = target.closest<HTMLElement>('[data-wish]');
    if (wish) {
      toggleSaved(wish.dataset.wish!);
      toast(isSaved(wish.dataset.wish!) ? 'Saved to wishlist' : 'Removed from wishlist');
    }
  });
}
