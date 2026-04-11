<script lang="ts">
	import PlayableColorWheel from '$lib/components/PlayableColorWheel.svelte';
	import { getDayInfo } from '$lib/engine/rasi';
	import { fly, fade } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';

	const today = new Date();
	const info = getDayInfo(today);
</script>

<div class="flex min-h-dvh flex-col items-center gap-4 md:gap-6 px-4 md:px-8 pb-24 pt-6 md:pt-10">
	<header class="text-center" in:fly={{ y: -20, duration: 400, easing: quintOut }}>
		<h1 class="text-2xl font-bold tracking-tight text-amber-900">วงล้อสี</h1>
		<p class="mt-1 text-xs text-amber-600/70">หมุน แตะ เรียนรู้สีที่เข้ากัน</p>
	</header>

	<div in:fade={{ duration: 300, delay: 200 }}>
		<PlayableColorWheel
			highlightColors={info.mustWear}
			forbiddenColors={info.forbidden}
		/>
	</div>

	<!-- Legend -->
	<div class="flex gap-4 text-xs text-amber-700" in:fade={{ duration: 300, delay: 400 }}>
		<div class="flex items-center gap-1">
			<span class="text-amber-500">&#9733;</span> สีมงคลวันนี้
		</div>
		<div class="flex items-center gap-1">
			<span class="text-red-500">&#10005;</span> ห้ามใส่วันนี้
		</div>
	</div>
</div>
