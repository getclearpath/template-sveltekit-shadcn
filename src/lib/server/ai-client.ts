/**
 * ai-client.ts — Pre-configured Anthropic AI client.
 *
 * Exports a singleton Anthropic client initialized with the ANTHROPIC_API_KEY
 * environment variable. Import this in server-side routes to make AI calls.
 */

import Anthropic from '@anthropic-ai/sdk';

/**
 * Singleton Anthropic client for server-side AI calls.
 *
 * The SDK reads ANTHROPIC_API_KEY from the environment automatically.
 * Do not import this in client-side code.
 */
export const aiClient = new Anthropic();
