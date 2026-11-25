import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage } from '@utils/storage';

export type WishlistState = {
  /** Product ids, the newest first. */
  ids: number[];
  toggle: (id: number) => void;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    set => ({
      ids: [],
      toggle: id =>
        set(({ ids }) => ({
          ids: ids.includes(id)
            ? ids.filter(other => other !== id)
            : [id, ...ids],
        })),
    }),
    {
      name: 'wishlist',
      version: 1,
      storage: createJSONStorage(() => storage),
      partialize: ({ ids }) => ({ ids }),
    },
  ),
);
