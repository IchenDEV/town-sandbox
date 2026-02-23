import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { InviteSection } from '../../src/components/user-menu/invite-section';

const t = (key: string) => key;

describe('InviteSection', () => {
  const defaultProps = {
    inviteCodes: [],
    newMaxUses: 5,
    error: '',
    success: '',
    loading: false,
    copySuccess: '',
    onMaxUsesChange: vi.fn(),
    onCreateInvite: vi.fn(),
    onDeleteInvite: vi.fn(),
    onCopyCode: vi.fn(),
    t,
  };

  it('renders create invite button', () => {
    render(<InviteSection {...defaultProps} />);
    expect(screen.getByText('ui.createInviteCode')).toBeInTheDocument();
  });

  it('shows invite codes', () => {
    const codes = [{ id: '1', code: 'INV-123', usedCount: 1, maxUses: 5 }];
    render(<InviteSection {...defaultProps} inviteCodes={codes} />);
    expect(screen.getByText('INV-123')).toBeInTheDocument();
    expect(screen.getByText('1/5')).toBeInTheDocument();
  });

  it('calls onCreateInvite when button clicked', () => {
    const onCreateInvite = vi.fn();
    render(<InviteSection {...defaultProps} onCreateInvite={onCreateInvite} />);
    fireEvent.click(screen.getByText('ui.createInviteCode'));
    expect(onCreateInvite).toHaveBeenCalled();
  });

  it('shows error message', () => {
    render(<InviteSection {...defaultProps} error="Something failed" />);
    expect(screen.getByText('Something failed')).toBeInTheDocument();
  });

  it('shows success message', () => {
    render(<InviteSection {...defaultProps} success="Created!" />);
    expect(screen.getByText('Created!')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(<InviteSection {...defaultProps} loading={true} />);
    expect(screen.getByText('ui.creatingInvite')).toBeInTheDocument();
  });

  it('calls onCopyCode when copy clicked', () => {
    const onCopyCode = vi.fn();
    const codes = [{ id: '1', code: 'INV-123', usedCount: 0, maxUses: 5 }];
    render(<InviteSection {...defaultProps} inviteCodes={codes} onCopyCode={onCopyCode} />);
    fireEvent.click(screen.getByText('ui.copy'));
    expect(onCopyCode).toHaveBeenCalledWith('INV-123');
  });

  it('shows copy success message', () => {
    render(<InviteSection {...defaultProps} copySuccess="Copied!" />);
    expect(screen.getByText('Copied!')).toBeInTheDocument();
  });
});
