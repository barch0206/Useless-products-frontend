import { fireEvent, render, screen } from '@testing-library/react';
import OrderConfirmation from './OrderConfirmation';

test('shows an illustrated invoice with doodle payment details and opens print to save as PDF', () => {
    const print = jest.fn();
    Object.defineProperty(window, 'print', { configurable: true, value: print });

    render(
        <OrderConfirmation
            theme="dark"
            onBackClick={jest.fn()}
            orderDetails={{
                orderNumber: 'ORD-20260102-123456',
                paymentMethod: 'Doodle me anything',
                doodleImage: 'data:image/png;base64,doodle',
                placedAt: '2026-01-02T03:04:00.000Z',
                items: [{
                    id: '1',
                    name: 'Glass Hammer',
                    desc: 'Guaranteed to shatter on first impact.',
                    img: '/glass-hammer.jpg',
                    price: 100,
                    quantity: 2,
                }],
                totalPrice: 205,
                deliveryDetails: {
                    location: { row: 1, column: 2 },
                    ticks: 5,
                    fee: 5,
                },
            }}
        />
    );

    expect(screen.getByText('Guaranteed to shatter on first impact.')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Glass Hammer' })).toHaveAttribute('src', '/glass-hammer.jpg');
    expect(screen.getByRole('img', { name: 'Doodle submitted as payment' })).toHaveAttribute(
        'src',
        'data:image/png;base64,doodle'
    );
    expect(screen.getByText('Subtotal')).toBeInTheDocument();
    expect(screen.getByText('Freight cost')).toBeInTheDocument();
    expect(screen.getByText(/ORD-20260102-123456/)).toBeInTheDocument();
    expect(screen.queryByText('Your foolishness has been registered')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /save invoice as pdf/i }));
    expect(print).toHaveBeenCalledTimes(1);
});
