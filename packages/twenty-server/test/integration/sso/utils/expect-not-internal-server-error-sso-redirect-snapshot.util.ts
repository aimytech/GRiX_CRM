import { getLoginTokenFromRedirectUrl } from 'test/integration/sso/utils/get-login-token-from-redirect-url.util';
export const expectNotInternalServerErrorSsoRedirectSnapshot = (
  redirectUrl: URL,
) => {
  const errorMessage = redirectUrl.searchParams.get('errorMessage');

  expect(errorMessage).not.toMatch(/^Authentication error:/);

  expect({
    pathname: redirectUrl.pathname,
    loginToken: getLoginTokenFromRedirectUrl(redirectUrl),
    errorMessage,
  }).toMatchSnapshot();
};
