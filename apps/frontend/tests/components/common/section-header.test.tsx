import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SectionHeader } from '../../../src/components/common/section-header';

describe('SectionHeader', () => {
  it('renders title text', () => {
    render(<SectionHeader title="Locations" />);
    expect(screen.getByText('Locations')).toBeInTheDocument();
  });

  it('renders count in parentheses', () => {
    render(<SectionHeader title="Agents" count={5} />);
    expect(screen.getByText('(5)')).toBeInTheDocument();
  });

  it('does not render count element when count not provided', () => {
    const { container } = render(<SectionHeader title="Items" />);
    expect(container.querySelector('span')).toBeNull();
  });
});
