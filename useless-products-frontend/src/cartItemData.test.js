import { getCartItemDisplay, hydrateCartItems } from './cartItemData';

test('hydrates products, jokes, and services using their cart ID formats', async () => {
    global.fetch = jest.fn((path) => Promise.resolve({
        ok: true,
        json: async () => {
            if (path === '/jokes.json') return ['First joke', 'Second joke'];
            if (path === '/stupid-services.json') {
                return {
                    catalog: {
                        categories: [
                            { services: [{ title: 'First service', price: '$499/hr', description: 'First description' }] },
                            { services: [{ title: 'Second service', price: '$299/hr', description: 'Second description' }] },
                        ],
                    },
                };
            }
            throw new Error(`Unexpected request: ${path}`);
        },
    }));

    const items = await hydrateCartItems([
        { productId: 'product-2', slug: 'example-product', name: null, quantity: 2, unitPriceCents: 0 },
        { productId: 'joke-1', name: null, quantity: 1, unitPriceCents: 0 },
        { productId: 'service-2', name: null, quantity: 3, unitPriceCents: 0 },
        { productId: '27', name: null, quantity: 1, unitPriceCents: 0 },
    ], [{
        id: '2',
        slug: 'example-product',
        name: 'Example Product',
        desc: 'Product description',
        basePriceCents: 1999,
    }]);

    expect(items).toEqual([
        expect.objectContaining({ id: 'product-2', name: 'Example Product', desc: 'Product description', price: 19.99 }),
        expect.objectContaining({ id: 'joke-1', name: 'Joke', desc: '', price: 36 }),
        expect.objectContaining({ id: 'service-2', name: 'Service', desc: '', price: 299 }),
        expect.objectContaining({ id: 'product-27', name: 'Product 27' }),
    ]);
    expect(global.fetch).toHaveBeenCalledTimes(2);
});

test('uses generic checkout labels for jokes and services', () => {
    expect(getCartItemDisplay('joke-12', 'Programmer Joke Pack 13', 'Long joke text')).toEqual({
        name: 'Joke',
        desc: '',
    });
    expect(getCartItemDisplay('service-4', 'Full service name', 'Full description')).toEqual({
        name: 'Service',
        desc: '',
    });
    expect(getCartItemDisplay('product-11', 'Product name', 'Product description')).toEqual({
        name: 'Product name',
        desc: 'Product description',
    });
});
