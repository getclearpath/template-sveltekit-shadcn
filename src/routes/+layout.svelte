<script lang="ts">
	import '../app.css';

	interface Props {
		children: import('svelte').Snippet;
	}

	let { children }: Props = $props();
</script>

<div class="min-h-screen bg-background">
	<nav class="border-b border-border bg-card">
		<div class="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
			<!-- CLEARPATH:PROJECT_NAME -->
			<a href="/" class="text-lg font-semibold text-foreground">My App</a>
			<div class="flex items-center gap-4">
				<a href="/login" class="text-sm text-muted-foreground hover:text-foreground">Sign in</a>
			</div>
		</div>
	</nav>

	<main>
		{@render children()}
	</main>
</div>
