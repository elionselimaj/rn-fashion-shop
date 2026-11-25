import { setTimeout as delay } from 'node:timers/promises';
import Anthropic from '@anthropic-ai/sdk';
import { fetchProduct, HttpError } from './product.ts';

const MODEL = 'claude-opus-5-5';
const MAX_TOKENS = 2000;
const MOCK_WORD_MS = 60;

const SYSTEM = `You are the stylist of a small fashion shop. The customer is
looking at one product and wants to know how to wear it. Suggest one outfit in
at most 60 words, in two or three plain sentences. Name kinds of garments and
colours, never brands or prices. Write text only: no headings, lists, markdown
or emoji.`;

const MOCK_SUGGESTION = `Let this piece lead and keep the rest quiet: a crisp
white shirt, straight dark trousers and simple shoes. Add one warm metal accent
and stop there. (Sample text: the server has no API key.)`;

/** Without a key the app still works, with a sample text. */
async function* mockSuggestion(signal: AbortSignal) {
  for (const word of MOCK_SUGGESTION.split(/\s+/)) {
    await delay(MOCK_WORD_MS, undefined, { signal });
    yield `${word} `;
  }
}

async function* claudeSuggestion(productId: number, signal: AbortSignal) {
  const { title, description } = await fetchProduct(productId, [
    'title',
    'description',
  ]);
  const stream = new Anthropic().beta.messages.stream(
    {
      model: MODEL,
      max_tokens: MAX_TOKENS,
      // a short text: the first words matter more than deep thought
      output_config: { effort: 'low' },
      // a wrongly declined request is answered by another model
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM,
      messages: [
        { role: 'user', content: JSON.stringify({ title, description }) },
      ],
    },
    { signal },
  );
  for await (const event of stream) {
    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'text_delta'
    ) {
      yield event.delta.text;
    }
  }
  const { stop_reason } = await stream.finalMessage();
  if (stop_reason !== 'end_turn') {
    throw new HttpError(502, `Suggestion ended early: ${stop_reason}`);
  }
}

export const suggestOutfit = (productId: number, signal: AbortSignal) =>
  process.env.ANTHROPIC_API_KEY
    ? claudeSuggestion(productId, signal)
    : mockSuggestion(signal);
