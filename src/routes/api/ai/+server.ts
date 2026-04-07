/**
 * +server.ts — AI chat endpoint with streaming response.
 *
 * Accepts POST requests with a messages array and returns a streaming
 * response from the Anthropic API. Applies configured guardrails
 * (logging, PII scrubbing, rate limiting) before and after the AI call.
 */

import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { aiClient } from '$lib/server/ai-client';
import { logAICall, scrubPII, isRateLimited } from '$lib/server/guardrails';

// CLEARPATH:SYSTEM_PROMPT
const SYSTEM_PROMPT = 'You are an AI assistant. Help the user with their request.';

// CLEARPATH:AI_MODEL
const AI_MODEL = 'claude-sonnet-4-20250514';

export const POST: RequestHandler = async ({ request, locals }) => {
	// Rate limiting check
	const userId = locals.user?.id ?? 'anonymous';
	if (isRateLimited(userId)) {
		return json({ error: 'Rate limit exceeded. Please try again later.' }, { status: 429 });
	}

	const body = await request.json();
	const { messages } = body;

	if (!messages || !Array.isArray(messages) || messages.length === 0) {
		return json({ error: 'Messages array is required' }, { status: 400 });
	}

	// Scrub PII from user messages before sending to AI
	const scrubbedMessages = messages.map((msg: { role: string; content: string }) => ({
		...msg,
		content: msg.role === 'user' ? scrubPII(msg.content) : msg.content
	}));

	const startTime = Date.now();

	try {
		const response = await aiClient.messages.create({
			model: AI_MODEL,
			max_tokens: 4096,
			system: SYSTEM_PROMPT,
			messages: scrubbedMessages,
			stream: true
		});

		const encoder = new TextEncoder();
		let inputTokens = 0;
		let outputTokens = 0;

		const stream = new ReadableStream({
			async start(controller) {
				try {
					for await (const event of response) {
						if (event.type === 'content_block_delta') {
							const delta = event.delta;
							if ('text' in delta) {
								controller.enqueue(
									encoder.encode(`data: ${JSON.stringify({ text: delta.text })}\n\n`)
								);
							}
						} else if (event.type === 'message_delta') {
							outputTokens = event.usage?.output_tokens ?? 0;
						} else if (event.type === 'message_start') {
							inputTokens = event.message?.usage?.input_tokens ?? 0;
						}
					}

					controller.enqueue(encoder.encode('data: [DONE]\n\n'));
					controller.close();

					// Log the completed AI call
					logAICall({
						timestamp: new Date().toISOString(),
						model: AI_MODEL,
						inputTokens,
						outputTokens,
						latencyMs: Date.now() - startTime,
						userId
					});
				} catch (err) {
					controller.error(err);
				}
			}
		});

		return new Response(stream, {
			headers: {
				'Content-Type': 'text/event-stream',
				'Cache-Control': 'no-cache',
				Connection: 'keep-alive'
			}
		});
	} catch (err) {
		console.error('AI call failed:', err instanceof Error ? err.message : String(err));
		return json({ error: 'AI request failed' }, { status: 500 });
	}
};
