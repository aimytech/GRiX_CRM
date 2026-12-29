import { Injectable } from '@nestjs/common';

import { isNonEmptyString } from '@sniptt/guards';
import { type Request, type Response } from 'express';
import { isDefined, parseJson } from 'twenty-shared/utils';

import { ConnectionProviderFlowCookieService } from 'src/engine/core-modules/application/connection-provider/connection-provider-flow-cookie.service';
import {
  AuthException,
  AuthExceptionCode,
} from 'src/engine/core-modules/auth/auth.exception';
import { type SocialSsoState } from 'src/engine/core-modules/auth/types/social-sso-state.type';

const CALLBACK_PATH_SUFFIX = '/redirect';
const HOST_ALIGNED_PARAM = 'oauthHostAligned';

export type SocialSsoFlowRequest = Request & { socialSsoBrowserNonce?: string };

@Injectable()
export class SocialSsoFlowBindingService {
  constructor(
    private readonly flowCookieService: ConnectionProviderFlowCookieService,
  ) {}

  // Returns the URL to restart the flow from when the browser is not on the callback host yet
  bindFlowToBrowserOrThrow({
    request,
    response,
    callbackUrl,
  }: {
    request: SocialSsoFlowRequest;
    response: Response;
    callbackUrl: string;
  }): string | undefined {
    if (this.isCallback(request)) {
      this.assertStateBelongsToBrowserOrThrow(request);

      return undefined;
    }

    // The nonce cookie is host-only, so it has to be set on the host that receives the callback
    const alignedUrl = this.findCallbackHostUrl({ request, callbackUrl });

    if (isDefined(alignedUrl)) {
      return alignedUrl;
    }

    request.socialSsoBrowserNonce = this.flowCookieService.attachBrowserNonce({
      request,
      response,
    });

    return undefined;
  }

  // Passport exchanges any code it receives, including one sent to the initiation route
  private isCallback(request: Request): boolean {
    return (
      request.path.endsWith(CALLBACK_PATH_SUFFIX) ||
      isDefined(request.query.code)
    );
  }

  private assertStateBelongsToBrowserOrThrow(request: Request): void {
    const { state } = request.query;
    const browserNonce = isNonEmptyString(state)
      ? parseJson<SocialSsoState>(state)?.browserNonce
      : undefined;

    if (
      isNonEmptyString(browserNonce) &&
      this.flowCookieService.readBrowserNonces(request).includes(browserNonce)
    ) {
      return;
    }

    throw new AuthException(
      'This sign-in was not started from this browser or has expired. Please try again.',
      AuthExceptionCode.OAUTH_ACCESS_DENIED,
    );
  }

  private findCallbackHostUrl({
    request,
    callbackUrl,
  }: {
    request: Request;
    callbackUrl: string;
  }): string | undefined {
    const callback = new URL(callbackUrl);

    if (
      callback.hostname === request.hostname ||
      isDefined(request.query[HOST_ALIGNED_PARAM])
    ) {
      return undefined;
    }

    const url = new URL(request.originalUrl, callback.origin);

    // Marks the hop so a proxy that rewrites Host cannot cause a redirect loop
    url.searchParams.set(HOST_ALIGNED_PARAM, 'true');

    return `${callback.origin}${url.pathname}${url.search}`;
  }
}
