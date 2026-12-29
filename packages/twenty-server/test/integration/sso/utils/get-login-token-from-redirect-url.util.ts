export const getLoginTokenFromRedirectUrl = (redirectUrl: URL) =>
  new URLSearchParams(redirectUrl.hash.substring(1)).get('loginToken');
