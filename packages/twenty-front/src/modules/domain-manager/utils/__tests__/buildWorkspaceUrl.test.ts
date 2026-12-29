import { buildWorkspaceUrl } from '@/domain-manager/utils/buildWorkspaceUrl';

describe('buildWorkspaceUrl', () => {
  it('should put search params in the query string', () => {
    expect(
      buildWorkspaceUrl({
        endpoint: 'https://acme.example.com/',
        pathname: '/welcome',
        searchParams: { email: 'jane@example.com', animateModal: false },
      }),
    ).toBe(
      'https://acme.example.com/welcome?email=jane%40example.com&animateModal=false',
    );
  });

  it('should carry the login token in the fragment only', () => {
    const url = new URL(
      buildWorkspaceUrl({
        endpoint: 'https://acme.example.com/',
        pathname: '/verify',
        searchParams: { loginToken: 'header.payload.sig', email: 'a@b.co' },
      }),
    );

    expect(url.search).toBe('?email=a%40b.co');
    expect(url.hash).toBe('#loginToken=header.payload.sig');
  });
});
