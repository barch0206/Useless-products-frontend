import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import DeliveryLocation from './DeliveryLocation';

test('selects a road tile, runs the route search, and proceeds with its tick cost', async () => {
    const onProceed = jest.fn();
    render(
        <DeliveryLocation
            theme="dark"
            onBackClick={jest.fn()}
            onProceed={onProceed}
        />
    );

    fireEvent.click(screen.getByRole('button', { name: /road at row 4, column 7/i }));
    expect(screen.getByRole('button', { name: /proceed to checkout/i })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: /proceed to checkout/i }));

    expect(screen.getByText(/Finding shortest path from stores and drop-off/)).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /northside store/i })).toHaveClass('visited-store');

    await waitFor(() => {
        expect(onProceed).toHaveBeenCalledWith({ row: 3, column: 6 }, 2);
    }, { timeout: 12000 });
    expect(screen.getByText('Route cost: $2 (2 ticks)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /northside store/i })).toHaveClass('matched-path');
    expect(screen.getByRole('button', { name: /road at row 4, column 8/i })).toHaveClass('matched-path');
    expect(screen.getByRole('button', { name: /road at row 4, column 7/i })).toHaveClass('matched-path');
}, 15000);
