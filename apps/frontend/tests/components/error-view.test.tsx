import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorView } from '../../src/components/error-view';

describe('ErrorView', () => {
  it('renders error message', () => {
    render(<ErrorView error="Something went wrong" />);
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText('common.error!')).toBeTruthy();
  });

  it('renders server optimizing text', () => {
    render(<ErrorView error="test" />);
    expect(screen.getByText('ui.serverOptimizing')).toBeInTheDocument();
  });
});
