<script lang="ts">
	import { clsx } from 'clsx';
	import type { Snippet } from 'svelte';

	type AuroraTextProps = {
		children: Snippet;
		class?: string;
		colors?: string[];
		speed?: number;
	};

	let {
		children,
		class: className = '',
		colors = ['#FF0080', '#7928CA', '#0070F3', '#38bdf8'],
		speed = 1
	}: AuroraTextProps = $props();
</script>

<span class={clsx('relative inline-block', className)}>
	<span class="sr-only">{@render children()}</span>
	<span
		class="animate-aurora relative bg-[length:200%_auto] bg-clip-text text-transparent drop-shadow-[0_0_1px_rgba(120,53,15,0.4)]"
		aria-hidden="true"
		style="
			background-image: linear-gradient(135deg, {colors.join(', ')}, {colors[0]});
			-webkit-background-clip: text;
			-webkit-text-fill-color: transparent;
			animation-duration: {10 / speed}s;
			-webkit-text-stroke: 0.5px rgba(120,53,15,0.3);"
	>
		{@render children()}
	</span>
</span>
