import Api, { ApiError } from '../src/api/Api';

const respond = (status: number, body: unknown) =>
  ({
    ok: status < 400,
    status,
    json: () => Promise.resolve(body),
  }) as Response;

const fetchMock = jest.spyOn(globalThis, 'fetch');

const bag = {
  id: 172,
  title: 'Blue handbag',
  description: 'A spacious bag.',
  category: 'womens-bags',
  price: 49.99,
  rating: 4.2,
  images: ['1.webp'],
};

afterEach(() => fetchMock.mockReset());

describe('Api', () => {
  it('requests a single category', async () => {
    fetchMock.mockResolvedValue(respond(200, { products: [bag] }));
    await expect(Api.getProducts('womens-bags')).resolves.toEqual([bag]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toContain(
      '/products/category/womens-bags',
    );
  });

  it('joins every category for "all"', async () => {
    fetchMock.mockResolvedValue(respond(200, { products: [] }));
    await Api.getProducts('all');
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it('rejects with the status of a failed request', async () => {
    fetchMock.mockResolvedValue(respond(500, {}));
    await expect(Api.getProduct(172)).rejects.toMatchObject({ status: 500 });
  });

  it('treats a product outside the catalogue as missing', async () => {
    fetchMock.mockResolvedValue(respond(200, { ...bag, id: 999 }));
    await expect(Api.getProduct(999)).rejects.toBeInstanceOf(ApiError);
  });
});
