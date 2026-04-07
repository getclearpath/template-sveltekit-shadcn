/**
 * supabase.ts — Supabase client factories for server and browser.
 *
 * Provides two client constructors: one for server-side requests (uses
 * cookies for session management via @supabase/ssr) and one for
 * browser-side auth operations.
 */

import { createServerClient, createBrowserClient as createBrowserSupabaseClient } from '@supabase/ssr';
import { env } from '$env/dynamic/public';
import type { Cookies } from '@sveltejs/kit';

/**
 * Create a Supabase client for server-side requests.
 *
 * Uses cookies for session management. Should be called once per request
 * in hooks.server.ts or +page.server.ts.
 *
 * @param cookies - SvelteKit cookies object from the request event
 * @returns Supabase client scoped to the current user's session
 */
export function createSupabaseServerClient(cookies: Cookies) {
	return createServerClient(env.PUBLIC_SUPABASE_URL ?? '', env.PUBLIC_SUPABASE_ANON_KEY ?? '', {
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: (cookiesToSet) => {
				cookiesToSet.forEach(({ name, value, options }) => {
					cookies.set(name, value, { ...options, path: '/' });
				});
			}
		}
	});
}

/**
 * Create a Supabase client for browser-side auth operations.
 *
 * @returns Supabase client for use in Svelte components
 */
export function createSupabaseBrowserClient() {
	return createBrowserSupabaseClient(env.PUBLIC_SUPABASE_URL ?? '', env.PUBLIC_SUPABASE_ANON_KEY ?? '');
}
