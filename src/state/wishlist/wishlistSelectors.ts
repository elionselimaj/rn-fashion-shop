import { useWishlistStore } from './wishlistStore';

// Each hook selects the smallest value its screen needs. A card reads one
// boolean, so saving another product does not re-render it.
export const useIsWishlisted = (id: number) =>
  useWishlistStore(({ ids }) => ids.includes(id));

export const useWishlistCount = () => useWishlistStore(({ ids }) => ids.length);

export const useWishlistIds = () => useWishlistStore(({ ids }) => ids);

/** The action never changes, so reading it causes no re-render. */
export const useToggleWishlist = () => useWishlistStore(({ toggle }) => toggle);
