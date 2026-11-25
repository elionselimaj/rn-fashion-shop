import { storage } from '../src/utils/storage';
import { useWishlistStore } from '../src/state/wishlist/wishlistStore';

const { toggle } = useWishlistStore.getState();
const ids = () => useWishlistStore.getState().ids;

beforeEach(() => useWishlistStore.setState({ ids: [] }));

describe('wishlistStore', () => {
  it('adds the newest first', () => {
    toggle(1);
    toggle(2);
    expect(ids()).toEqual([2, 1]);
  });

  it('removes a product toggled again', () => {
    toggle(1);
    toggle(2);
    toggle(1);
    expect(ids()).toEqual([2]);
  });

  it('keeps only the ids on disk', () => {
    toggle(7);
    expect(JSON.parse(storage.getItem('wishlist') ?? '')).toEqual({
      state: { ids: [7] },
      version: 1,
    });
  });

  it('comes back from disk', async () => {
    storage.setItem(
      'wishlist',
      JSON.stringify({ state: { ids: [5] }, version: 1 }),
    );
    await useWishlistStore.persist.rehydrate();
    expect(ids()).toEqual([5]);
  });
});
