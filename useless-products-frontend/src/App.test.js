import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

test('shows the Stupid System Designs section and its elevator design placeholder', async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole('button', { name: /menu/i }));
  await user.click(screen.getByRole('button', { name: /stupid system designs/i }));

  expect(screen.getByText(/stupid system designs/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /elevator design/i })).toBeInTheDocument();
});
