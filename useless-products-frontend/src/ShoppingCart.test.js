import { fireEvent, render, screen } from '@testing-library/react';
import ShoppingCart from './ShoppingCart';
import { API_BASE_URL, normalizeApiProduct } from './productApi';
import { clearCart, getCart, removeCartItem, setCartItemQuantity, toCartItemId } from './cartApi';

test('restores cart items saved in local storage without showing product images', async () => {
    window.localStorage.setItem('uselessProductsCart', JSON.stringify({
        '28': {
            id: '28',
            name: 'Glass Hammer',
            desc: 'Guaranteed to shatter on first impact.',
            price: 4,
            quantity: 2,
        },
    }));

    render(
        <ShoppingCart
            theme="dark"
            onBackClick={jest.fn()}
            onCartUpdated={jest.fn()}
            onPlaceOrderClick={jest.fn()}
        />
    );

    expect(await screen.findByText('Glass Hammer')).toBeInTheDocument();
    expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
});

test('reports edited quantities to the account cart owner', () => {
    const onSetQuantity = jest.fn();
    render(
        <ShoppingCart
            theme="dark"
            cartItems={[{ id: '42', name: 'Example Product', price: 19.99, quantity: 2 }]}
            onSetQuantity={onSetQuantity}
            onBackClick={jest.fn()}
            onPlaceOrderClick={jest.fn()}
        />
    );

    fireEvent.change(screen.getByRole('spinbutton', { name: 'Quantity for Example Product' }), {
        target: { value: '3' },
    });

    expect(onSetQuantity).toHaveBeenCalledWith('42', 3);
});

test('preserves string item IDs in authenticated cart mutations', async () => {
    global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ items: [], totalPriceCents: 0 }),
    });

    await getCart('access-token');
    expect(global.fetch).toHaveBeenLastCalledWith(`${API_BASE_URL}/api/v1/cart`, {
        headers: { Authorization: 'Bearer access-token' },
    });

    await setCartItemQuantity('access-token', '11', 3);
    expect(global.fetch).toHaveBeenLastCalledWith(`${API_BASE_URL}/api/v1/cart/items/product-11`, {
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer access-token' },
        method: 'PUT',
        body: JSON.stringify({ quantity: 3 }),
    });

    await setCartItemQuantity('access-token', 'joke-0', 3);
    expect(global.fetch).toHaveBeenLastCalledWith(`${API_BASE_URL}/api/v1/cart/items/joke-0`, {
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer access-token' },
        method: 'PUT',
        body: JSON.stringify({ quantity: 3 }),
    });

    await removeCartItem('access-token', 'service-1');
    expect(global.fetch).toHaveBeenLastCalledWith(`${API_BASE_URL}/api/v1/cart/items/service-1`, {
        headers: { Authorization: 'Bearer access-token' },
        method: 'DELETE',
    });

    await clearCart('access-token');
    expect(global.fetch).toHaveBeenLastCalledWith(`${API_BASE_URL}/api/v1/cart`, {
        headers: { Authorization: 'Bearer access-token' },
        method: 'DELETE',
    });
});

test('preserves backend product IDs as strings', () => {
    expect(normalizeApiProduct({ id: 42, name: 'Example' }).id).toBe('42');
    expect(normalizeApiProduct({ id: 'sku-ab12', name: 'Example' }).id).toBe('sku-ab12');
    expect(toCartItemId('11')).toBe('product-11');
    expect(toCartItemId('product-11')).toBe('product-11');
});
