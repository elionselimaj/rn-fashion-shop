// MMKV's own Jest mock still loads the native Nitro module on import.
export const createMMKV = () => {
  const values = new Map<string, string>();
  return {
    getString: (key: string) => values.get(key),
    set: (key: string, value: string) => void values.set(key, value),
    remove: (key: string) => values.delete(key),
  };
};
