import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

jest.mock('react-ga4', () => ({
  __esModule: true,
  default: {
    initialize: jest.fn(),
    send: jest.fn(),
  },
}));

beforeEach(() => {
  Object.defineProperty(window, 'scrollTo', {
    value: jest.fn(),
    writable: true,
  });
});

import App from './App';

test('shows the Stupid System Designs section and lets the title open design pages', async () => {
  render(<App />);

  await userEvent.click(screen.getByRole('button', { name: /menu/i }));
  await userEvent.click(screen.getByRole('button', { name: /stupid system designs/i }));

  expect(screen.getByRole('heading', { name: /stupid system designs/i })).toBeInTheDocument();

  const elevatorTitle = screen.getByRole('button', { name: /^elevator design$/i });
  expect(elevatorTitle).toBeInTheDocument();

  const cacheTitle = screen.getByRole('button', { name: /^cache design$/i });
  expect(cacheTitle).toBeInTheDocument();

  const atmTitle = screen.getByRole('button', { name: /^atm design$/i });
  expect(atmTitle).toBeInTheDocument();

  const slotBookingsTitle = screen.getByRole('button', { name: /^slot bookings design$/i });
  expect(slotBookingsTitle).toBeInTheDocument();

  await userEvent.click(elevatorTitle);
  expect(screen.getByRole('heading', { name: /elevator design/i })).toBeInTheDocument();

  const backButtons = screen.getAllByRole('button', { name: /back to designs/i });
  await userEvent.click(backButtons[0]);
  await userEvent.click(cacheTitle);
  expect(screen.getByRole('heading', { name: /cache design/i })).toBeInTheDocument();

  await userEvent.click(screen.getAllByRole('button', { name: /back to designs/i })[0]);
  await userEvent.click(atmTitle);
  expect(screen.getByRole('heading', { name: /atm design/i })).toBeInTheDocument();

  await userEvent.click(screen.getAllByRole('button', { name: /back to designs/i })[0]);
  await userEvent.click(slotBookingsTitle);
  expect(screen.getByRole('heading', { name: /slot bookings design/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /functional requirements/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /c\+\+ sample code/i })).toBeInTheDocument();
});

test('opens the Stupid Algorithms complexity cheat sheet from navigation', async () => {
  render(<App />);

  await userEvent.click(screen.getByRole('button', { name: /menu/i }));
  await userEvent.click(screen.getByRole('button', { name: /stupid algorithms/i }));

  expect(screen.getByRole('heading', { name: /stupid algorithms/i })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /time & space complexity/i }));

  expect(screen.getByRole('heading', { name: /time & space complexity cheat sheet/i })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: /constraint/i })).toBeInTheDocument();
  expect(screen.getAllByRole('cell', { name: 'O(2^(n/2))' })).toHaveLength(2);
  expect(screen.getByRole('columnheader', { name: /think of/i })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: /Floyd-Warshall, all triples/i })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: /Binary lifting/i })).toBeInTheDocument();

  await userEvent.click(screen.getAllByRole('button', { name: /back to algorithms/i })[0]);
  expect(screen.getByRole('heading', { name: /stupid algorithms/i })).toBeInTheDocument();
});

test('opens the Doodles page from navigation', async () => {
  render(<App />);

  await userEvent.click(screen.getByRole('button', { name: /menu/i }));
  await userEvent.click(screen.getByRole('button', { name: /^doodles$/i }));

  expect(screen.getByText('Page is still being built.')).toBeInTheDocument();
});

test('opens Kadane’s sum and product variations from Stupid Algorithms', async () => {
  render(<App />);

  await userEvent.click(screen.getByRole('button', { name: /menu/i }));
  await userEvent.click(screen.getByRole('button', { name: /stupid algorithms/i }));
  await userEvent.click(screen.getByRole('button', { name: /kadane's algorithm/i }));

  expect(screen.getByRole('heading', { name: /kadane's algorithm/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /maximum subarray sum/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /maximum subarray product/i })).toBeInTheDocument();
  expect(screen.getByText(/minEndingHere/)).toBeInTheDocument();

  await userEvent.click(screen.getAllByRole('button', { name: /back to algorithms/i })[0]);
  expect(screen.getByRole('heading', { name: /stupid algorithms/i })).toBeInTheDocument();
});

test('opens the Rabin–Karp and sliding window writeups from Stupid Algorithms', async () => {
  render(<App />);

  await userEvent.click(screen.getByRole('button', { name: /menu/i }));
  await userEvent.click(screen.getByRole('button', { name: /stupid algorithms/i }));

  await userEvent.click(screen.getByRole('button', { name: /rabin–karp algorithm/i }));
  expect(screen.getByRole('heading', { name: /rabin–karp algorithm/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /^complexity$/i })).toBeInTheDocument();
  expect(screen.getByText(/verify the characters whenever the hashes match/i)).toBeInTheDocument();

  await userEvent.click(screen.getAllByRole('button', { name: /back to algorithms/i })[0]);
  await userEvent.click(screen.getByRole('button', { name: /^sliding window$/i }));
  expect(screen.getByRole('heading', { name: /^sliding window$/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /longest substring without repeating characters/i })).toBeInTheDocument();
  expect(screen.getByText(/fixed-size sliding window with a rolling hash/i)).toBeInTheDocument();
});
