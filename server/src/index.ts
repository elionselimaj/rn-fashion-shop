import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import Stripe from 'stripe';
import { CURRENCY, fetchAmount } from './price.ts';
import { HttpError, parseProductId } from './product.ts';
import { suggestOutfit } from './stylist.ts';

/** Reads a key, and refuses a live one: this sample must never charge. */
const testKey = (name: string, prefix: string) => {
  const value = process.env[name];
  if (value && !value.startsWith(prefix)) {
    throw new Error(`${name} must be a Stripe test key (${prefix}...)`);
  }
  return value;
};

const secretKey = testKey('STRIPE_SECRET_KEY', 'sk_test_');
const publishableKey = testKey('STRIPE_PUBLISHABLE_KEY', 'pk_test_');
const stripe = secretKey ? new Stripe(secretKey) : undefined;
const port = Number(process.env.PORT ?? 4242);

const app = express();
app.use(express.json({ limit: '1kb' }));

app.post('/payment-intent', async (req: Request, res: Response) => {
  const productId = parseProductId(req.body?.productId);
  if (!stripe || !publishableKey) {
    throw new HttpError(503, 'Stripe keys are missing');
  }
  const amount = await fetchAmount(productId);
  const intent = await stripe.paymentIntents.create({
    amount,
    currency: CURRENCY,
    automatic_payment_methods: { enabled: true },
    metadata: { productId: String(productId) },
  });
  res.json({ clientSecret: intent.client_secret, publishableKey });
});

app.post('/stylist', async (req: Request, res: Response) => {
  const productId = parseProductId(req.body?.productId);
  const abort = new AbortController();
  // a closed sheet must not keep paying for tokens
  res.on('close', () => abort.abort());

  try {
    for await (const text of suggestOutfit(productId, abort.signal)) {
      if (!res.headersSent) res.type('text/plain; charset=utf-8');
      res.write(text);
    }
    res.end();
  } catch (error) {
    if (abort.signal.aborted) return;
    if (!res.headersSent) throw error;
    // too late for a status: a cut connection tells the app it is incomplete
    console.error(error);
    res.destroy();
  }
});

// Express knows an error handler by its four parameters.
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  // what express.json() raises for a malformed or oversized body
  if ('type' in error && String(error.type).startsWith('entity.')) {
    res.status(400).json({ error: 'Invalid request body' });
    return;
  }
  // details stay in the log: they may describe the account
  console.error(error);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(port, () => console.log(`Listening on http://localhost:${port}`));
