import { postToServer } from './postToServer';

/** Calls `onText` with each piece of the suggestion as it arrives. */
export const streamSuggestion = async (
  productId: number,
  onText: (text: string) => void,
  signal: AbortSignal,
) => {
  const response = await postToServer('/stylist', { productId }, signal);
  const reader = response.body?.getReader();
  if (!reader) throw new Error('The response has no body');

  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    // "stream" holds back a character that is split over two chunks
    onText(decoder.decode(value, { stream: true }));
  }
};
