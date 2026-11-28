import { fireEvent, render, screen } from '@testing-library/react';
import ShoppingCart from './ShoppingCart';
import { API_BASE_URL } from './productApi';
import { checkoutCart, clearCart, getCart, removeCartItem, setCartItemQuantity } from './cartApi';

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

test('uses the caller token for cart reads and mutations, without a user id', async () => {
    global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ items: [], totalPriceCents: 0 }),
    });

    await getCart('access-token');
    expect(global.fetch).toHaveBeenLastCalledWith(`${API_BASE_URL}/api/v1/cart`, {
        headers: { Authorization: 'Bearer access-token' },
    });

    await setCartItemQuantity('access-token', 42, 3);
    expect(global.fetch).toHaveBeenLastCalledWith(`${API_BASE_URL}/api/v1/cart/items/42`, {
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer access-token' },
        method: 'PUT',
        body: JSON.stringify({ quantity: 3 }),
    });

    await removeCartItem('access-token', 42);
    expect(global.fetch).toHaveBeenLastCalledWith(`${API_BASE_URL}/api/v1/cart/items/42`, {
        headers: { Authorization: 'Bearer access-token' },
        method: 'DELETE',
    });

    await clearCart('access-token');
    expect(global.fetch).toHaveBeenLastCalledWith(`${API_BASE_URL}/api/v1/cart`, {
        headers: { Authorization: 'Bearer access-token' },
        method: 'DELETE',
    });

    await checkoutCart('access-token');
    expect(global.fetch).toHaveBeenLastCalledWith(`${API_BASE_URL}/api/v1/checkout`, {
        headers: { Authorization: 'Bearer access-token' },
        method: 'POST',
    });
});
