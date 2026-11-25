import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { focusManager, QueryClient } from '@tanstack/react-query';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';
import { AppState } from 'react-native';
import { storage } from '@utils/storage';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // a catalogue changes slowly: five minutes saves a request per visit
      staleTime: 5 * MINUTE,
      // must outlive the persisted cache, or restored entries are collected
      gcTime: DAY,
      retry: 1,
    },
  },
});

export const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister: createSyncStoragePersister({ storage, key: 'query-cache' }),
  maxAge: DAY,
  // change whenever the Product shape changes
  buster: '1',
};

/** React Native has no window focus: refetch stale data on foreground. */
export const subscribeToAppFocus = () => {
  const subscription = AppState.addEventListener('change', status =>
    focusManager.setFocused(status === 'active'),
  );
  return () => subscription.remove();
};
