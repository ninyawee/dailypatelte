<script lang="ts">
	import { getDayInfoRange, type DayInfo } from '$lib/engine/rasi';
	import { COLOR_HEX, isLightColor } from '$lib/engine/colors';
	import { createWebHaptics } from 'web-haptics/svelte';
	import { onDestroy } from 'svelte';
	import { fly, fade, scale } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';

	const { trigger, destroy } = createWebHaptics();
	onDestroy(destroy);

	const THAI_DAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
	const THAI_MONTHS = [
		'มกราคม',
		'กุมภาพันธ์',
		'มีนาคม',
		'เมษายน',
		'พฤษภาคม',
		'มิถุนายน',
		'กรกฎาคม',
		'สิงหาคม',
		'กันยายน',
		'ตุลาคม',
		'พฤศจิกายน',
		'ธันวาคม'
	];

	const STORAGE_KEY = 'trip-packed-days';

	function formatThaiDate(date: Date): string {
		const dayName = THAI_DAYS[date.getDay()];
		const day = date.getDate();
		const month = THAI_MONTHS[date.getMonth()];
		const buddhistYear = date.getFullYear() + 543;
		return `วัน${dayName}ที่ ${day} ${month} ${buddhistYear}`;
	}

	function formatShortDate(date: Date): string {
		return `${date.getDate()} ${THAI_MONTHS[date.getMonth()].slice(0, 3)}.`;
	}

	function toDateString(date: Date): string {
		const y = date.getFullYear();
		const m = String(date.getMonth() + 1).padStart(2, '0');
		const d = String(date.getDate()).padStart(2, '0');
		return `${y}-${m}-${d}`;
	}

	function parseLocalDate(str: string): Date {
		const [y, m, d] = str.split('-').map(Number);
		return new Date(y, m - 1, d);
	}

	const today = new Date();
	const defaultEnd = new Date(today);
	defaultEnd.setDate(defaultEnd.getDate() + 2);

	let startStr = $state(toDateString(today));
	let endStr = $state(toDateString(defaultEnd));

	let startDate = $derived(parseLocalDate(startStr));
	let endDate = $derived(parseLocalDate(endStr));

	let days: DayInfo[] = $derived(
		startDate <= endDate ? getDayInfoRange(startDate, endDate) : []
	);

	let checkedDays = $state<Set<string>>(new Set());

	$effect(() => {
		try {
			const stored = localStorage.getItem(STORAGE_KEY);
			if (stored) {
				checkedDays = new Set(JSON.parse(stored) as string[]);
			}
		} catch {
			// ignore
		}
	});

	$effect(() => {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(checkedDays)));
		} catch {
			// ignore
		}
	});

	function toggleDay(dateStr: string) {
		const next = new Set(checkedDays);
		if (next.has(dateStr)) {
			next.delete(dateStr);
			trigger('light');
		} else {
			next.add(dateStr);
			trigger('success');
		}
		checkedDays = next;
	}

	function getHex(color: string): string {
		return COLOR_HEX[color] ?? '#888888';
	}

	let allPacked = $derived(days.length > 0 && days.every((d) => checkedDays.has(toDateString(d.date))));
	let packedCount = $derived(days.filter((d) => checkedDays.has(toDateString(d.date))).length);

	const CONFETTI_EMOJIS = ['✨', '🎉', '⭐', '💖', '🌟', '🎀'];

	let celebrationFired = $state(false);

	// Fire haptic celebration when allPacked first becomes true
	$effect(() => {
		if (allPacked && !celebrationFired) {
			celebrationFired = true;
			trigger('success');
		}
		if (!allPacked) {
			celebrationFired = false;
		}
	});
</script>

<div class="min-h-dvh bg-[#fefce8] px-4 pb-24 pt-6">
	<!-- Header -->
	<header class="mb-6 text-center" in:fly={{ y: -20, duration: 350, easing: quintOut }}>
		<h1 class="text-2xl font-bold tracking-tight text-amber-900">แพ็คกระเป๋า</h1>
		<p class="mt-1 text-sm text-amber-700">เตรียมชุดสีมงคลให้ครบทุกวัน</p>
	</header>

	<!-- Date Range Picker -->
	<section class="mb-6 rounded-2xl bg-white p-4 shadow-sm" in:fly={{ y: 20, duration: 350, delay: 100, easing: quintOut }}>
		<div class="grid grid-cols-2 gap-3">
			<label class="flex flex-col gap-1">
				<span class="text-xs font-medium text-amber-800">วันเริ่มต้น</span>
				<input
					type="date"
					bind:value={startStr}
					class="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-200"
				/>
			</label>
			<label class="flex flex-col gap-1">
				<span class="text-xs font-medium text-amber-800">วันสิ้นสุด</span>
				<input
					type="date"
					bind:value={endStr}
					min={startStr}
					class="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-200"
				/>
			</label>
		</div>
		{#if days.length > 0}
			<p class="mt-2 text-center text-xs text-amber-600">
				{days.length} วัน — เตรียมแล้ว {packedCount}/{days.length}
			</p>
		{/if}
	</section>

	{#if days.length > 0}
		<!-- Progress bar -->
		{#if days.length > 1}
			<div class="mb-6 overflow-hidden rounded-full bg-amber-100" in:fade={{ duration: 300, delay: 200 }}>
				<div
					class="h-2 rounded-full bg-green-400 transition-all duration-300"
					style="width: {(packedCount / days.length) * 100}%"
				></div>
			</div>
		{/if}

		<!-- Packing Checklist — one outfit set per day -->
		<section class="mb-6">
			<h2 class="mb-3 text-base font-semibold text-amber-900">ชุดที่ต้องเตรียม</h2>
			<div class="space-y-3 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
				{#each days as day, i}
					{@const dateStr = toDateString(day.date)}
					{@const checked = checkedDays.has(dateStr)}
					<button
						in:fly={{ x: -20, duration: 300, delay: 250 + i * 60, easing: quintOut }}
						type="button"
						onclick={() => toggleDay(dateStr)}
						class="flex w-full items-start gap-3 rounded-2xl bg-white p-4 shadow-sm transition-all active:scale-[0.98] {checked ? 'opacity-50' : ''}"
					>
						<!-- Checkbox -->
						<div
							class="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors {checked
								? 'border-green-400 bg-green-400 text-white'
								: 'border-amber-300 bg-amber-50'}"
						>
							{#if checked}
								<svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" style="animation: check-pop 250ms ease-out">
									<path
										fill-rule="evenodd"
										d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
										clip-rule="evenodd"
									/>
								</svg>
							{/if}
						</div>

						<!-- Day info + color set -->
						<div class="flex-1 text-left">
							<p class="text-sm font-semibold text-amber-900 {checked ? 'line-through' : ''}">
								{formatThaiDate(day.date)}
							</p>
							<p class="mb-2 text-xs text-amber-600">{day.rasi}</p>

							<!-- Color set as swatches -->
							<div class="flex flex-wrap gap-1.5">
								{#each day.mustWear as color}
									{@const hex = getHex(color)}
									<span
										class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium shadow-sm"
										style="background-color: {hex}; color: {isLightColor(hex) ? '#78350f' : '#fefce8'};"
									>
										{color}
									</span>
								{/each}
							</div>

							<!-- Optional colors -->
							{#if day.optional.length > 0}
								<div class="mt-1.5 flex flex-wrap gap-1">
									{#each day.optional as color}
										{@const hex = getHex(color)}
										<span
											class="inline-flex items-center rounded-full border border-amber-200 px-2 py-0.5 text-xs text-amber-700"
											style="background-color: {hex}20;"
										>
											{color}
										</span>
									{/each}
								</div>
							{/if}
						</div>
					</button>
				{/each}
			</div>
		</section>

		<!-- All packed celebration -->
		{#if allPacked}
			<div class="relative mb-6 rounded-2xl bg-green-50 p-4 text-center shadow-sm" in:scale={{ start: 0.8, duration: 400, easing: quintOut }}>
				{#each CONFETTI_EMOJIS as emoji, i}
					<span
						class="pointer-events-none absolute left-1/2 top-0 text-xl"
						style="animation: confetti-rise 800ms ease-out forwards; animation-delay: {i * 100}ms; transform: translateX({(i - 2.5) * 30}px)"
					>{emoji}</span>
				{/each}
				<p class="text-base font-bold text-green-800">เตรียมครบแล้ว!</p>
				<p class="text-sm text-green-600">เที่ยวให้สนุกนะ</p>
			</div>
		{/if}

	{:else}
		<div class="rounded-2xl bg-white p-8 text-center shadow-sm">
			<p class="text-amber-600">เลือกวันเดินทางก่อนนะ</p>
		</div>
	{/if}
</div>
