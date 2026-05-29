import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { HoldRequestPanel } from '../src/components/HoldRequestPanel';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false
    }
  }
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>{children}</BrowserRouter>
  </QueryClientProvider>
);

describe('HoldRequestPanel', () => {
  it('renders hold request panel component', () => {
    render(<HoldRequestPanel />, { wrapper });
    expect(screen.getByText('暂缓请求审批')).toBeInTheDocument();
  });
});
