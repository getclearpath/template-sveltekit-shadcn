/**
 * guardrails.ts — Runtime AI guardrails for logging, PII scrubbing, and rate limiting.
 *
 * Each guardrail is independently configurable via CLEARPATH_CONFIG. All three
 * are present in the codebase but only active when their config flag is enabled.
 */

// CLEARPATH:GUARDRAILS_CONFIG
const GUARDRAILS_CONFIG = {
	logging: true,
	piiScrubbing: false,
	rateLimiting: false,
	rateLimit: 60
};

// ── AI Call Logging ──────────────────────────────────────────────────────────

interface AICallLog {
	timestamp: string;
	model: string;
	inputTokens: number;
	outputTokens: number;
	latencyMs: number;
	userId?: string;
}

/**
 * Log an AI call with structured metadata.
 *
 * Always present when guardrails are enabled. Logs token usage and latency
 * for monitoring and cost tracking.
 *
 * @param log - Structured log entry for the AI call
 */
export function logAICall(log: AICallLog): void {
	if (!GUARDRAILS_CONFIG.logging) return;

	console.log(
		JSON.stringify({
			type: 'ai_call',
			...log
		})
	);
}

// ── PII Scrubbing ────────────────────────────────────────────────────────────

const PII_PATTERNS = [
	{ name: 'email', pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
	{ name: 'phone', pattern: /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g },
	{ name: 'ssn', pattern: /\b\d{3}-\d{2}-\d{4}\b/g },
	{ name: 'credit_card', pattern: /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g }
];

/**
 * Scrub PII from text before sending to AI providers.
 *
 * Replaces detected PII patterns (email, phone, SSN, credit card) with
 * placeholder tokens. Only active when piiScrubbing is enabled in config.
 *
 * @param text - Input text that may contain PII
 * @returns Text with PII replaced by [REDACTED_TYPE] placeholders
 */
export function scrubPII(text: string): string {
	if (!GUARDRAILS_CONFIG.piiScrubbing) return text;

	let scrubbed = text;
	for (const { name, pattern } of PII_PATTERNS) {
		scrubbed = scrubbed.replace(pattern, `[REDACTED_${name.toUpperCase()}]`);
	}
	return scrubbed;
}

// ── Rate Limiting ────────────────────────────────────────────────────────────

interface RateLimiterEntry {
	timestamps: number[];
}

const rateLimiterStore = new Map<string, RateLimiterEntry>();
const WINDOW_MS = 60_000;

/**
 * Check if a request should be rate limited.
 *
 * Uses an in-memory sliding window counter. Only active when rateLimiting
 * is enabled in config. Returns true if the request exceeds the configured
 * rate limit (requests per minute).
 *
 * @param identifier - Unique identifier for the rate limit bucket (e.g., user ID, IP)
 * @returns true if the request should be blocked, false if allowed
 */
export function isRateLimited(identifier: string): boolean {
	if (!GUARDRAILS_CONFIG.rateLimiting) return false;

	const now = Date.now();
	const entry = rateLimiterStore.get(identifier) ?? { timestamps: [] };

	// Remove timestamps outside the sliding window
	entry.timestamps = entry.timestamps.filter((t) => now - t < WINDOW_MS);

	if (entry.timestamps.length >= GUARDRAILS_CONFIG.rateLimit) {
		return true;
	}

	entry.timestamps.push(now);
	rateLimiterStore.set(identifier, entry);
	return false;
}
