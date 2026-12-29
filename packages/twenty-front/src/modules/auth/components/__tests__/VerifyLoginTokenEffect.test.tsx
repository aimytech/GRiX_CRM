import { render } from '@testing-library/react';

import { VerifyLoginTokenEffect } from '@/auth/components/VerifyLoginTokenEffect';

const mockVerifyLoginToken = jest.fn();
const mockNavigate = jest.fn();

jest.mock('@/auth/hooks/useIsLogged', () => ({ useIsLogged: () => false }));
jest.mock('@/auth/hooks/useVerifyLogin', () => ({
  useVerifyLogin: () => ({ verifyLoginToken: mockVerifyLoginToken }),
}));
jest.mock('~/hooks/useNavigateApp', () => ({
  useNavigateApp: () => mockNavigate,
}));

describe('VerifyLoginTokenEffect', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should redeem the token from the fragment and strip it from the URL', () => {
    window.history.replaceState(
      null,
      '',
      '/verify?returnToPath=%2Fobjects#loginToken=header.payload.sig',
    );

    render(<VerifyLoginTokenEffect />);

    expect(mockVerifyLoginToken).toHaveBeenCalledWith('header.payload.sig');
    expect(window.location.hash).toBe('');
    expect(window.location.search).toBe('?returnToPath=%2Fobjects');
  });

  it('should send a signed-out visitor without a token to sign in', () => {
    window.history.replaceState(null, '', '/verify');

    render(<VerifyLoginTokenEffect />);

    expect(mockVerifyLoginToken).not.toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalled();
  });
});
