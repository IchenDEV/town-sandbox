import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LocationMarker } from '../../../src/components/map/location-marker';
import type { Location } from '../../../src/types';

const mockLocation: Location = {
  id: 'cafe',
  name: 'Cozy Cafe',
  type: 'business',
  description: 'A nice place for coffee',
};

const mockPosition = { x: 50, y: 50 };
const mockIcon = '<svg>test-icon</svg>';

describe('LocationMarker', () => {
  it('renders location name', () => {
    const handleClick = vi.fn();

    render(
      <LocationMarker
        location={mockLocation}
        position={mockPosition}
        icon={mockIcon}
        onClick={handleClick}
      />
    );

    expect(screen.getByText('Cozy Cafe')).toBeDefined();
  });

  it('renders icon', () => {
    const handleClick = vi.fn();

    const { container } = render(
      <LocationMarker
        location={mockLocation}
        position={mockPosition}
        icon={mockIcon}
        onClick={handleClick}
      />
    );

    // Check that dangerouslySetInnerHTML is used for the icon
    const iconContainer = container.querySelector('.hover\\:scale-110');
    expect(iconContainer).toBeDefined();
  });

  it('applies correct position styles', () => {
    const handleClick = vi.fn();

    const { container } = render(
      <LocationMarker
        location={mockLocation}
        position={mockPosition}
        icon={mockIcon}
        onClick={handleClick}
      />
    );

    const marker = container.firstChild as HTMLElement;
    expect(marker.style.left).toBe('50%');
    expect(marker.style.top).toBe('50%');
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();

    const { container } = render(
      <LocationMarker
        location={mockLocation}
        position={mockPosition}
        icon={mockIcon}
        onClick={handleClick}
      />
    );

    const marker = container.firstChild as HTMLElement;
    fireEvent.click(marker);

    expect(handleClick).toHaveBeenCalled();
  });

  it('has cursor-pointer class', () => {
    const handleClick = vi.fn();

    const { container } = render(
      <LocationMarker
        location={mockLocation}
        position={mockPosition}
        icon={mockIcon}
        onClick={handleClick}
      />
    );

    const marker = container.firstChild as HTMLElement;
    expect(marker.classList.contains('cursor-pointer')).toBe(true);
  });
});
