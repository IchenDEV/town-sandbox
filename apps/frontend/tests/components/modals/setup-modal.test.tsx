import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SetupModal } from '../../../src/components/setup-modal/setup-modal';

vi.mock('../../src/hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string, _params?: Record<string, string | number>) => key,
    language: 'en' as const,
    setLanguage: vi.fn(),
    availableLanguages: ['en', 'zh'],
  }),
  useTranslation: () => ({
    t: (key: string, _params?: Record<string, string | number>) => key,
    language: 'en' as const,
    setLanguage: vi.fn(),
    availableLanguages: ['en', 'zh'],
  }),
}));

vi.mock('../../src/services/i18n', () => ({
  t: (key: string, _params?: Record<string, string | number>) => key,
  initI18n: vi.fn().mockResolvedValue(undefined),
  getLanguage: () => 'en',
  setLanguage: vi.fn().mockResolvedValue(undefined),
  getAvailableLanguages: () => ['en', 'zh'],
  getTranslations: () => ({}),
  default: {
    t: (key: string) => key,
    initI18n: vi.fn().mockResolvedValue(undefined),
    getLanguage: () => 'en',
    setLanguage: vi.fn().mockResolvedValue(undefined),
    getAvailableLanguages: () => ['en', 'zh'],
    getTranslations: () => ({}),
  },
}));

const mockSetupAdmin = vi.fn();
vi.mock('../../src/services/api', () => ({
  setupAdmin: (...args: any[]) => mockSetupAdmin(...args),
}));

vi.mock('../../src/utils/cookie', () => ({
  setCookie: vi.fn(),
  getCookie: vi.fn(),
  removeCookie: vi.fn(),
  getAuth: vi.fn(() => ({ token: null, user: null })),
}));

describe('SetupModal', () => {
  const onComplete = vi.fn();

  it('returns null when isOpen=false', () => {
    const { container } = render(<SetupModal isOpen={false} onComplete={onComplete} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders form fields when isOpen=true', () => {
    render(<SetupModal isOpen={true} onComplete={onComplete} />);
    expect(screen.getByText('auth.setupTitle')).toBeInTheDocument();
    expect(screen.getByText('auth.email')).toBeInTheDocument();
    expect(screen.getByText('auth.password')).toBeInTheDocument();
    expect(screen.getByText('auth.confirmPassword')).toBeInTheDocument();
  });

  it('validation: empty fields show error', async () => {
    render(<SetupModal isOpen={true} onComplete={onComplete} />);
    fireEvent.click(screen.getByText('ui.createAdminAccount'));
    await waitFor(() => {
      expect(screen.getByText('ui.fillAllFields')).toBeInTheDocument();
    });
  });

  it('password mismatch shows error', async () => {
    render(<SetupModal isOpen={true} onComplete={onComplete} />);

    const inputs = screen.getAllByRole('textbox');
    const emailInput = inputs[0];
    const passwordInputs = document.querySelectorAll('input[type="password"]');

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordInputs[0], { target: { value: 'password123' } });
    fireEvent.change(passwordInputs[1], { target: { value: 'different' } });

    fireEvent.click(screen.getByText('ui.createAdminAccount'));
    await waitFor(() => {
      expect(screen.getByText('auth.passwordMismatch')).toBeInTheDocument();
    });
  });

  it('password too short shows error', async () => {
    render(<SetupModal isOpen={true} onComplete={onComplete} />);

    const inputs = screen.getAllByRole('textbox');
    const emailInput = inputs[0];
    const passwordInputs = document.querySelectorAll('input[type="password"]');

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordInputs[0], { target: { value: 'short' } });
    fireEvent.change(passwordInputs[1], { target: { value: 'short' } });

    fireEvent.click(screen.getByText('ui.createAdminAccount'));
    await waitFor(() => {
      expect(screen.getByText('auth.passwordMinLength')).toBeInTheDocument();
    });
  });
});
