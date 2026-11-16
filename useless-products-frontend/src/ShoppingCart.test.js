import { render, screen } from '@testing-library/react';
import ShoppingCart from './ShoppingCart';

test('restores cart items saved in local storage', async () => {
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
});
