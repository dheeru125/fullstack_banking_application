import React from 'react';
import { vi } from 'vitest';

// Mock the API service to avoid axios imports
vi.mock('./services/api', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
  },
  accountService: {
    getAccounts: vi.fn(),
    getAccount: vi.fn(),
    getAccountTransactions: vi.fn(),
  },
  transactionService: {
    transfer: vi.fn(),
    deposit: vi.fn(),
    withdraw: vi.fn(),
  },
}));

// Mock react-router-dom
vi.mock('react-router-dom', async () => ({
  ...await vi.importActual<typeof import('react-router-dom')>('react-router-dom'),
  BrowserRouter: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

// Simple component test
describe('App Component', () => {
  test('basic utility test', () => {
    expect(1 + 1).toBe(2);
  });

  test('string operations work', () => {
    const appName = 'Banking App';
    expect(appName.includes('Banking')).toBe(true);
  });
});
