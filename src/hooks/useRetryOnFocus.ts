import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

/**
 * Tries a failed request again when its screen comes back into view. React
 * Native gives React Query no signal when the network returns, so an error
 * would otherwise stay until the user taps "Try again".
 */
export const useRetryOnFocus = (isError: boolean, retry: () => unknown) => {
  useFocusEffect(
    useCallback(() => {
      if (isError) retry();
    }, [isError, retry]),
  );
};
