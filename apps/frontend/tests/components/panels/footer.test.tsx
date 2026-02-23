import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Footer } from '../../../src/components/footer/footer';

describe('Footer', () => {
  it('renders GitHub link', () => {
    render(<Footer />);
    const link = screen.getByRole('link', { name: /github/i });
    expect(link).toBeDefined();
    expect(link).toHaveAttribute('href', 'https://github.com/IchenDEV/town-sandbox');
  });
});
