import { fetchAmount, toMinorUnits } from '../server/src/price';
import { HttpError, parseProductId } from '../server/src/product';

const fetchMock = jest.spyOn(globalThis, 'fetch');

const respond = (ok: boolean, body: unknown) =>
  ({ ok, json: () => Promise.resolve(body) }) as Response;

describe('toMinorUnits', () => {
  it.each([
    [19.99, 1999],
    [129.99, 12999],
    [50, 5000],
  ])('turns %d into %d', (price, cents) => {
    expect(toMinorUnits(price)).toBe(cents);
  });
});

describe('parseProductId', () => {
  it.each([undefined, '172', 1.5, null, {}])('refuses %p', value => {
    expect(() => parseProductId(value)).toThrow(HttpError);
  });

  it('refuses a product that is not sold', () => {
    expect(() => parseProductId(999)).toThrow('Unknown product');
  });

  it('takes a product of the catalogue', () => {
    expect(parseProductId(172)).toBe(172);
  });
});

describe('fetchAmount', () => {
  it('reads the price from the product source', async () => {
    fetchMock.mockResolvedValue(respond(true, { price: 49.99 }));
    await expect(fetchAmount(172)).resolves.toBe(4999);
  });

  it.each([
    ['a missing price', respond(true, {})],
    ['a zero price', respond(true, { price: 0 })],
    ['a failed response', respond(false, {})],
  ])('refuses %s', async (_name, response) => {
    fetchMock.mockResolvedValue(response);
    await expect(fetchAmount(172)).rejects.toMatchObject({ status: 502 });
  });

  it('reports an unreachable source', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    await expect(fetchAmount(172)).rejects.toMatchObject({ status: 502 });
  });
});
