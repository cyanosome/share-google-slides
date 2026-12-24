import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { getToken, type JWT } from "next-auth/jwt";
import type { NextRequest } from "next/server";

export const GOOGLE_OAUTH_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/drive.file",
  "https://www.googleapis.com/auth/presentations.readonly",
].join(" ");

interface ExtendedJWT extends JWT {
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number;
  authError?: string;
}

async function refreshGoogleAccessToken(token: ExtendedJWT): Promise<ExtendedJWT> {
  if (!token.refreshToken) {
    return { ...token, authError: "RefreshTokenMissing" };
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return { ...token, authError: "GoogleOAuthNotConfigured" };
  }

  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "refresh_token",
        refresh_token: token.refreshToken,
      }),
    });

    const data = (await res.json()) as {
      access_token?: string;
      expires_in?: number;
      refresh_token?: string;
      error?: string;
    };

    if (!res.ok || !data.access_token) {
      return { ...token, authError: data.error ?? "RefreshAccessTokenError" };
    }

    return {
      ...token,
      accessToken: data.access_token,
      expiresAt: Math.floor(Date.now() / 1000) + (data.expires_in ?? 3600),
      refreshToken: data.refresh_token ?? token.refreshToken,
      authError: undefined,
    };
  } catch {
    return { ...token, authError: "RefreshAccessTokenError" };
  }
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim() &&
      process.env.AUTH_SECRET?.trim()
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET || "dev-fallback-secret-change-in-production",
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          scope: GOOGLE_OAUTH_SCOPES,
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, account }) {
      const ext = token as ExtendedJWT;

      if (account) {
        return {
          ...ext,
          accessToken: account.access_token,
          refreshToken: account.refresh_token ?? ext.refreshToken,
          expiresAt:
            account.expires_at ?? Math.floor(Date.now() / 1000) + 3600,
          authError: undefined,
        };
      }

      if (ext.expiresAt && Date.now() < (ext.expiresAt - 60) * 1000) {
        return ext;
      }

      return refreshGoogleAccessToken(ext);
    },
    async session({ session, token }) {
      const ext = token as ExtendedJWT;
      return {
        ...session,
        hasDriveAccess: Boolean(ext.accessToken) && !ext.authError,
        authError: ext.authError,
      };
    },
  },
});

/**
 * Extracts and refreshes (if needed) the server-side Google OAuth access token
 * from the encrypted Auth.js JWT cookie without exposing tokens in /api/auth/session.
 */
export async function getServerGoogleAccessToken(
  req: NextRequest
): Promise<{ accessToken: string | null; email: string | null; error?: string }> {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret) {
    return { accessToken: null, email: null, error: "AUTH_SECRET_MISSING" };
  }

  const token =
    ((await getToken({
      req,
      secret,
      secureCookie: true,
    })) as ExtendedJWT | null) ??
    ((await getToken({
      req,
      secret,
      secureCookie: false,
    })) as ExtendedJWT | null);

  if (!token) {
    return { accessToken: null, email: null, error: "UNAUTHENTICATED" };
  }

  const email = typeof token.email === "string" ? token.email : null;
  if (
    token.accessToken &&
    (!token.expiresAt || Date.now() < (token.expiresAt - 60) * 1000)
  ) {
    return { accessToken: token.accessToken, email };
  }

  const refreshed = await refreshGoogleAccessToken(token);
  if (!refreshed.accessToken || refreshed.authError) {
    return {
      accessToken: null,
      email,
      error: refreshed.authError ?? "TOKEN_REFRESH_FAILED",
    };
  }

  return { accessToken: refreshed.accessToken, email };
}
