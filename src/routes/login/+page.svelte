<script lang="ts">
	import { enhance } from '$app/forms';

	interface Props {
		form: { error?: string } | null;
	}

	let { form }: Props = $props();

	let email = $state('');
	let password = $state('');
</script>

<div class="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4">
	<div class="w-full max-w-sm">
		<div class="rounded-lg border border-border bg-card p-6 shadow-sm">
			<h1 class="mb-6 text-2xl font-semibold text-card-foreground">Sign in</h1>

			{#if form?.error}
				<div class="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
					{form.error}
				</div>
			{/if}

			<form method="POST" use:enhance class="space-y-4">
				<div>
					<label for="email" class="mb-1.5 block text-sm font-medium text-foreground">Email</label>
					<input
						id="email"
						name="email"
						type="email"
						bind:value={email}
						required
						class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
						placeholder="you@example.com"
					/>
				</div>

				<div>
					<label for="password" class="mb-1.5 block text-sm font-medium text-foreground">Password</label>
					<input
						id="password"
						name="password"
						type="password"
						bind:value={password}
						required
						class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
						placeholder="••••••••"
					/>
				</div>

				<button
					type="submit"
					class="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
				>
					Sign in
				</button>
			</form>

			<p class="mt-4 text-center text-sm text-muted-foreground">
				Don't have an account? <a href="/signup" class="text-primary hover:underline">Sign up</a>
			</p>
		</div>
	</div>
</div>
