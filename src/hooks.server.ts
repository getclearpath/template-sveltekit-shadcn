/**
 * hooks.server.ts — SvelteKit server hooks for Supabase auth.
 *
 * Creates a Supabase client per request, validates the session, and
 * protects routes by redirecting unauthenticated users to /login.
 */

import { redirect, type Handle } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/server/supabase';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.supabase = createSupabaseServerClient(event.cookies);

	event.locals.safeGetSession = async () => {
		const {
			data: { session }
		} = await event.locals.supabase.auth.getSession();

		if (!session) {
			return { session: null, user: null };
		}

		const {
			data: { user },
			error
		} = await event.locals.supabase.auth.getUser();

		if (error) {
			return { session: null, user: null };
		}

		return { session, user };
	};

	const { session, user } = await event.locals.safeGetSession();
	event.locals.session = session;
	event.locals.user = user;

	// Protect routes: redirect unauthenticated users to /login
	const publicPaths = ['/login', '/signup'];
	const isPublicPath = publicPaths.some((path) => event.url.pathname.startsWith(path));

	if (!session && !isPublicPath && event.url.pathname !== '/') {
		throw redirect(303, '/login');
	}

	// Redirect authenticated users away from auth pages
	if (session && isPublicPath) {
		throw redirect(303, '/');
	}

	return resolve(event, {
		filterSerializedResponseHeaders(name) {
			return name === 'content-range' || name === 'x-supabase-api-version';
		}
	});
};
