import { type Response } from 'express';

import { ConnectionProviderFlowCookieService } from 'src/engine/core-modules/application/connection-provider/connection-provider-flow-cookie.service';
import { AuthException } from 'src/engine/core-modules/auth/auth.exception';
import {
  SocialSsoFlowBindingService,
  type SocialSsoFlowRequest,
} from 'src/engine/core-modules/auth/services/social-sso-flow-binding.service';
import { type TwentyConfigService } from 'src/engine/core-modules/twenty-config/twenty-config.service';

const CALLBACK_URL = 'https://app.example.com/auth/google/redirect';

const buildRequest = (overrides: Partial<SocialSsoFlowRequest>) =>
  ({
    path: '/auth/google',
    originalUrl: '/auth/google',
    hostname: 'app.example.com',
    query: {},
    headers: {},
    ...overrides,
  }) as SocialSsoFlowRequest;

describe('SocialSsoFlowBindingService', () => {
  const cookie = jest.fn();
  const response = { cookie } as unknown as Response;
  const service = new SocialSsoFlowBindingService(
    new ConnectionProviderFlowCookieService({
      get: (key: string) =>
        key === 'SERVER_URL' ? 'https://app.example.com' : 'lax',
    } as unknown as TwentyConfigService),
  );

  const bind = (request: SocialSsoFlowRequest) =>
    service.bindFlowToBrowserOrThrow({
      request,
      response,
      callbackUrl: CALLBACK_URL,
    });

  const startFlow = () => {
    const request = buildRequest({});

    expect(bind(request)).toBeUndefined();

    const [cookieName, cookieValue] = cookie.mock.calls[0];

    return {
      state: JSON.stringify({ browserNonce: request.socialSsoBrowserNonce }),
      cookieHeader: `${cookieName}=${cookieValue}`,
    };
  };

  beforeEach(() => jest.clearAllMocks());

  it('should accept the callback in the browser that started the flow', () => {
    const { state, cookieHeader } = startFlow();

    expect(
      bind(
        buildRequest({
          path: '/auth/google/redirect',
          query: { code: 'code', state },
          headers: { cookie: cookieHeader },
        }),
      ),
    ).toBeUndefined();
  });

  it('should refuse the callback in another browser', () => {
    const { state } = startFlow();

    expect(() =>
      bind(
        buildRequest({
          path: '/auth/google/redirect',
          query: { code: 'code', state },
        }),
      ),
    ).toThrow(AuthException);
  });

  it('should refuse a callback without a nonce in its state', () => {
    const { cookieHeader } = startFlow();

    expect(() =>
      bind(
        buildRequest({
          path: '/auth/google/redirect',
          query: { code: 'code', state: '{}' },
          headers: { cookie: cookieHeader },
        }),
      ),
    ).toThrow(AuthException);
  });

  it('should refuse a code sent to the initiation route', () => {
    expect(() => bind(buildRequest({ query: { code: 'code' } }))).toThrow(
      AuthException,
    );
  });

  it('should restart once from the callback host', () => {
    const alignedUrl = bind(
      buildRequest({
        hostname: 'acme.example.com',
        originalUrl: '/auth/google?workspaceId=1',
      }),
    );

    expect(alignedUrl).toBe(
      'https://app.example.com/auth/google?workspaceId=1&oauthHostAligned=true',
    );
    expect(cookie).not.toHaveBeenCalled();

    expect(
      bind(
        buildRequest({
          hostname: 'proxy.internal',
          query: { oauthHostAligned: 'true' },
        }),
      ),
    ).toBeUndefined();
    expect(cookie).toHaveBeenCalledTimes(1);
  });
});
