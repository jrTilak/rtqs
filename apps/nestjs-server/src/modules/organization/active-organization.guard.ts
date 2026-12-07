import {
  Inject,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  AuthService,
  type MemberHasPermissionOptions,
  type UserSession,
} from '@thallesp/nestjs-better-auth';
import { APIError } from 'better-auth/api';
import { fromNodeHeaders } from 'better-auth/node';
import type { Request } from 'express';

type OrganizationAuth = {
  api: {
    hasPermission(input: {
      headers: Headers;
      body: MemberHasPermissionOptions & { organizationId: string };
    }): Promise<{ success: boolean }>;
  };
};

@Injectable()
export class ActiveOrganizationGuard implements CanActivate {
  constructor(
    @Inject(AuthService) private readonly _auth: AuthService<OrganizationAuth>,
    @Inject(Reflector) private readonly _reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context
      .switchToHttp()
      .getRequest<
        Request<{ organizationId: string }> & { session: UserSession }
      >();
    const { organizationId } = request.params;
    if (organizationId !== request.session.session.activeOrganizationId)
      return false;

    // MemberHasPermission resolves the active organization from a separate session read.
    // Bind the same policy to the URL even if another tab switches organizations.
    const policy =
      this._reflector.getAllAndOverride<MemberHasPermissionOptions>(
        'MEMBER_HAS_PERMISSION',
        [context.getHandler(), context.getClass()],
      );
    if (!policy) return false;
    try {
      const result = await this._auth.api.hasPermission({
        headers: fromNodeHeaders(request.headers),
        body: { organizationId, permissions: policy.permissions },
      });
      return result.success;
    } catch (error) {
      if (error instanceof APIError && [401, 403].includes(error.statusCode))
        return false;
      throw error;
    }
  }
}
