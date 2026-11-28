import { fireEvent, render, screen } from '@testing-library/react';
import OrderConfirmation from './OrderConfirmation';

test('shows an item invoice without images and opens print to save as PDF', () => {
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
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('Items subtotal')).toBeInTheDocument();
    expect(screen.getByText('Delivery')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Get refund' })).not.toBeInTheDocument();
    expect(screen.getAllByText(/ORD-20260102-123456/)).toHaveLength(2);
    expect(screen.queryByText('Your foolishness has been registered')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Print receipt' }));
    expect(print).toHaveBeenCalledTimes(1);
});

test('reveals the refund image when an unfulfilled amount is available', () => {
    render(
        <OrderConfirmation
            theme="dark"
            onBackClick={jest.fn()}
            orderDetails={{
                orderNumber: 'ORD-20261128-123456',
                paymentMethod: 'Card',
                placedAt: '2026-11-28T12:00:00.000Z',
                items: [{ id: '42', name: 'Example Product', price: 19.99, quantity: 3 }],
                totalPrice: 59.97,
                checkoutResult: {
                    items: [{
                        productId: 42,
                        name: 'Example Product',
                        requestedQuantity: 4,
                        fulfilledQuantity: 3,
                        unfulfilledQuantity: 1,
                        unitPriceCents: 1999,
                        refundAmountCents: 1999,
                    }],
                    totalRefundAmountCents: 1999,
                },
            }}
        />
    );

    expect(screen.queryByRole('img', { name: 'Refund confirmation' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Get refund' }));
    expect(screen.getByRole('img', { name: 'Refund confirmation' })).toHaveAttribute('src', '/refund.jpg');
});
