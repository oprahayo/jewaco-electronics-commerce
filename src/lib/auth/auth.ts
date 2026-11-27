/**
 * BetterAuth Server Configuration — Jewaco Electronics
 *
 * Email/Password auth with Jewaco role system:
 *   customer | store_keeper | manager | super_admin
 */

import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';

import { db } from '@/server/db/client';
import { getSecret } from '#airo/secrets';
import * as schema from '@/server/db/schema';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'mysql',
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),

  secret: getSecret('BETTER_AUTH_SECRET') as string,

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // can enable later with email skill
  },

  // Extend the user object with Jewaco's role field
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: 'customer',
        input: false, // not settable by user on signup
      },
    },
  },

  // CORS: trust airoapp.ai subdomains + localhost
  trustedOrigins: (request) => {
    if (!request) return [];
    const origin = request.headers.get('origin');
    if (!origin) return [];
    try {
      const { hostname } = new URL(origin);
      if (
        hostname.endsWith('.airoapp.ai') ||
        hostname.endsWith('.test-airoapp.ai') ||
        hostname === 'localhost' ||
        hostname === '127.0.0.1'
      ) {
        return [origin];
      }
      return [];
    } catch {
      return [];
    }
  },

  // Preview iframe: needs SameSite=None + Secure + Partitioned
  ...(process.env.AIRO_PREVIEW === 'true' && {
    advanced: {
      defaultCookieAttributes: {
        sameSite: 'none' as const,
        secure: true,
        partitioned: true,
      },
    },
  }),
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session['user'];

// Jewaco role type
export type JewacoRole = 'customer' | 'store_keeper' | 'manager' | 'super_admin';
