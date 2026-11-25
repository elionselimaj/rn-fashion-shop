import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import Stripe from 'stripe';
import {
  CheckoutError,
  CURRENCY,
  fetchAmount,
  parseProductId,
} from './price.ts';

/** Reads a key, and refuses a live one: this sample must never charge. */
const testKey = (name: string, prefix: string) => {
  const value = process.env[name];
  if (!value?.startsWith(prefix)) {
    throw new Error(`${name} must be a Stripe test key (${prefix}...)`);
  }
  return value;
};

const stripe = new Stripe(testKey('STRIPE_SECRET_KEY', 'sk_test_'));
const publishableKey = testKey('STRIPE_PUBLISHABLE_KEY', 'pk_test_');
const port = Number(process.env.PORT ?? 4242);

const app = express();
app.use(express.json({ limit: '1kb' }));

app.post('/payment-intent', async (req: Request, res: Response) => {
  const productId = parseProductId(req.body?.productId);
  const amount = await fetchAmount(productId);
  const intent = await stripe.paymentIntents.create({
    amount,
    currency: CURRENCY,
    automatic_payment_methods: { enabled: true },
    metadata: { productId: String(productId) },
  });
  res.json({ clientSecret: intent.client_secret, publishableKey });
});

// Express knows an error handler by its four parameters.
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof CheckoutError) {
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
  res.status(500).json({ error: 'Payment could not be started' });
});

app.listen(port, () => console.log(`Listening on http://localhost:${port}`));
