import { isDefined } from 'twenty-shared/utils';

export const buildWorkspaceUrl = ({
  endpoint,
  pathname,
  searchParams,
}: {
  endpoint: string;
  pathname?: string;
  searchParams?: Record<string, string | boolean>;
}) => {
  const url = new URL(endpoint);
  const { loginToken, ...safeSearchParams } = searchParams ?? {};

  if (isDefined(pathname)) {
    url.pathname = pathname;
  }

  Object.entries(safeSearchParams).forEach(([key, value]) =>
    url.searchParams.set(key, value.toString()),
  );

  // The fragment keeps the token out of access logs, proxies and Referer headers
  if (isDefined(loginToken)) {
    url.hash = `loginToken=${encodeURIComponent(loginToken)}`;
  }

  return url.toString();
};
