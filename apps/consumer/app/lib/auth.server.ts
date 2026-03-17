import { createCookieSessionStorage, redirect } from 'react-router';
import * as argon2 from 'argon2';
import { eq } from 'drizzle-orm';
import { getDb } from './db.server';
import { users } from '@demonstration/shared';

const SESSION_SECRET = process.env.SESSION_SECRET || 'change-me-in-production';

const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: '__session',
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: '/',
    sameSite: 'lax',
    secrets: [SESSION_SECRET],
    secure: process.env.NODE_ENV === 'production',
  },
});

function getSession(request: Request) {
  return sessionStorage.getSession(request.headers.get('Cookie'));
}

export async function signup(email: string, password: string, displayName: string) {
  const db = getDb();

  // Check if email already exists
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existing) {
    return { error: 'An account with this email already exists.' };
  }

  const passwordHash = await argon2.hash(password);
  const [user] = await db
    .insert(users)
    .values({ email, passwordHash, displayName })
    .returning({ id: users.id });

  return { userId: user.id };
}

export async function login(email: string, password: string) {
  const db = getDb();
  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    return { error: 'Invalid email or password.' };
  }

  const valid = await argon2.verify(user.passwordHash, password);
  if (!valid) {
    return { error: 'Invalid email or password.' };
  }

  return { userId: user.id };
}

export async function createUserSession(userId: string, redirectTo: string) {
  const session = await sessionStorage.getSession();
  session.set('userId', userId);
  return redirect(redirectTo, {
    headers: { 'Set-Cookie': await sessionStorage.commitSession(session) },
  });
}

export async function getUserId(request: Request): Promise<string | null> {
  const session = await getSession(request);
  const userId = session.get('userId');
  return typeof userId === 'string' ? userId : null;
}

export async function requireUserId(request: Request): Promise<string> {
  const userId = await getUserId(request);
  if (!userId) {
    throw redirect('/login');
  }
  return userId;
}

export async function getUser(request: Request) {
  const userId = await getUserId(request);
  if (!userId) return null;

  const db = getDb();
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return user ?? null;
}

export async function logout(request: Request) {
  const session = await getSession(request);
  return redirect('/', {
    headers: { 'Set-Cookie': await sessionStorage.destroySession(session) },
  });
}
