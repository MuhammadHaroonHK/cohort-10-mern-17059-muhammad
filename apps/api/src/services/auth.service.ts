import { randomUUID } from 'node:crypto';
import { getRefreshTokenExpiresAt } from '../config/auth.js';
import {
  refreshTokenSessionRepository,
  type RefreshTokenSessionRepository,
} from '../repositories/refresh-token-session.repository.js';
import {
  DuplicateEmailError,
  userRepository,
  type UserProfile,
  type UserRepository,
} from '../repositories/user.repository.js';
import type { PublicUser, UserSummary } from '../types/api.js';
import { AppError } from '../utils/app-error.js';
import { unauthenticatedError } from '../utils/http-errors.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { createAccessToken, generateRefreshToken, hashRefreshToken } from '../utils/tokens.js';
import type {
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from '../validators/auth.validator.js';

export interface LoginResult {
  user: UserSummary;
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}

export interface RefreshResult {
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}

export interface AuthService {
  register(input: RegisterInput): Promise<PublicUser>;
  login(input: LoginInput): Promise<LoginResult>;
  refresh(refreshToken: string | undefined): Promise<RefreshResult>;
  logout(refreshToken: string | undefined): Promise<void>;
  getCurrentUser(userId: string): Promise<PublicUser>;
  updateCurrentUser(userId: string, input: UpdateProfileInput): Promise<PublicUser>;
}

// A valid Argon2id hash of a throwaway value. Verifying it for unknown emails
// keeps the login response time close to the wrong-password path.
const dummyPasswordHash =
  '$argon2id$v=19$m=19456,t=2,p=1$Xp1vrZpm1yi2rvJeOEvTGQ$4FfGCWaiQfnBAAU5vBgzoVdShMG7MshvSBjqWb02qSo';

function emailAlreadyExistsError(): AppError {
  return new AppError(
    409,
    'EMAIL_ALREADY_EXISTS',
    'An account with this email address already exists.',
  );
}

function invalidCredentialsError(): AppError {
  return new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
}

function createRefreshTokenValue(): {
  token: string;
  tokenHash: string;
  expiresAt: Date;
} {
  const token = generateRefreshToken();

  return {
    token,
    tokenHash: hashRefreshToken(token),
    expiresAt: getRefreshTokenExpiresAt(),
  };
}

function hasRefreshToken(refreshToken: string | undefined): refreshToken is string {
  return refreshToken !== undefined && refreshToken.length > 0;
}

function toUserSummary(user: Pick<UserProfile, 'id' | 'name' | 'email'>): UserSummary {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

function toPublicUser(user: UserProfile): PublicUser {
  return {
    ...toUserSummary(user),
    createdAt: user.createdAt.toISOString(),
  };
}

export function createAuthService(
  users: UserRepository = userRepository,
  sessions: RefreshTokenSessionRepository = refreshTokenSessionRepository,
): AuthService {
  return {
    async register(input) {
      if (await users.emailExists(input.email)) {
        throw emailAlreadyExistsError();
      }

      const passwordHash = await hashPassword(input.password);

      try {
        const user = await users.create({
          name: input.name,
          email: input.email,
          passwordHash,
        });

        return toPublicUser(user);
      } catch (error) {
        if (error instanceof DuplicateEmailError) {
          throw emailAlreadyExistsError();
        }

        throw error;
      }
    },

    async login(input) {
      const user = await users.findForLogin(input.email);

      if (user === null) {
        await verifyPassword(dummyPasswordHash, input.password);
        throw invalidCredentialsError();
      }

      const passwordMatches = await verifyPassword(user.passwordHash, input.password);

      if (!passwordMatches) {
        throw invalidCredentialsError();
      }

      const refreshSession = createRefreshTokenValue();
      const accessToken = await createAccessToken(user.id);

      await sessions.create({
        userId: user.id,
        familyId: randomUUID(),
        tokenHash: refreshSession.tokenHash,
        expiresAt: refreshSession.expiresAt,
      });

      return {
        user: toUserSummary(user),
        accessToken,
        refreshToken: refreshSession.token,
        refreshTokenExpiresAt: refreshSession.expiresAt,
      };
    },

    async refresh(refreshToken) {
      if (!hasRefreshToken(refreshToken)) {
        throw unauthenticatedError();
      }

      const replacement = createRefreshTokenValue();
      const outcome = await sessions.rotate({
        tokenHash: hashRefreshToken(refreshToken),
        replacementTokenHash: replacement.tokenHash,
        replacementExpiresAt: replacement.expiresAt,
      });

      if (outcome.status !== 'rotated') {
        throw unauthenticatedError();
      }

      const accessToken = await createAccessToken(outcome.userId);

      return {
        accessToken,
        refreshToken: replacement.token,
        refreshTokenExpiresAt: replacement.expiresAt,
      };
    },

    async logout(refreshToken) {
      if (!hasRefreshToken(refreshToken)) {
        return;
      }

      await sessions.revokeFamilyByTokenHash(hashRefreshToken(refreshToken));
    },

    async getCurrentUser(userId) {
      const user = await users.findById(userId);

      if (user === null) {
        throw unauthenticatedError();
      }

      return toPublicUser(user);
    },

    async updateCurrentUser(userId, input) {
      const user = await users.updateName(userId, input.name);

      if (user === null) {
        throw unauthenticatedError();
      }

      return toPublicUser(user);
    },
  };
}

export const authService = createAuthService();
