<script lang="ts">
	import { onMount } from 'svelte';
	import { DotLottie } from '@lottiefiles/dotlottie-web';

	let { class: className = '' }: { class?: string } = $props();

	let canvas: HTMLCanvasElement;
	let dotLottie: DotLottie | null = null;
	let paused = $state(true);
	let pauseTimer: ReturnType<typeof setTimeout> | null = null;

	function scheduleRandomPause() {
		if (pauseTimer) clearTimeout(pauseTimer);

		const pauseDuration = 2000 + Math.random() * 8000; // 2-10 seconds
		pauseTimer = setTimeout(() => {
			dotLottie?.play();
			paused = false;
		}, pauseDuration);
	}

	function handleTap() {
		if (pauseTimer) clearTimeout(pauseTimer);
		dotLottie?.play();
		paused = false;
	}

	onMount(() => {
		dotLottie = new DotLottie({
			canvas,
			src: '/cat.lottie',
			loop: true,
			autoplay: false,
			speed: 0.4
		});

		dotLottie.addEventListener('complete', () => {
			dotLottie?.pause();
			paused = true;
			scheduleRandomPause();
		});

		dotLottie.addEventListener('loop', () => {
			dotLottie?.pause();
			paused = true;
			scheduleRandomPause();
		});

		// Start first animation after a short delay
		setTimeout(() => {
			dotLottie?.play();
			paused = false;
		}, 1200);

		return () => {
			if (pauseTimer) clearTimeout(pauseTimer);
			dotLottie?.destroy();
		};
	});
</script>

<button
	onclick={handleTap}
	class="inline-block cursor-pointer border-none bg-transparent p-0 {className}"
	class:opacity-80={paused}
	aria-label="kawaii cat animation"
	style="transition: opacity 300ms ease-out;"
>
	<canvas bind:this={canvas} width="120" height="120" class="h-full w-full"></canvas>
</button>
