<script lang="ts">
	import { page } from '$app/state';
	import { getDayInfo } from '$lib/engine/rasi';
	import { COLOR_HEX, isLightColor } from '$lib/engine/colors';
	import { COLOR_THEORY } from '$lib/engine/color-theory';
	import LadySilhouette from '$lib/components/LadySilhouette.svelte';
	import { AuroraText } from '$lib/components/magic/aurora-text';
	import { BorderBeam } from '$lib/components/magic/border-beam';
	import ColorSheet from '$lib/components/ColorSheet.svelte';
	import SettingsSheet from '$lib/components/SettingsSheet.svelte';
	import { heroReveal } from '$lib/transitions';
	import { createWebHaptics } from 'web-haptics/svelte';
	import { onMount, onDestroy } from 'svelte';
	import { fly, fade, scale } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';

	const DAY_NAMES = [
		'อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'
	] as const;
	const MONTH_NAMES = [
		'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
		'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
	] as const;

	const { trigger, destroy } = createWebHaptics();
	onDestroy(destroy);

	let floatReady = $state(false);
	let sheetOpen = $state(false);
	let sheetColor = $state<{ name: string; hex: string } | null>(null);
	let previewColor = $state<string | null>(null);
	let settingsOpen = $state(false);

	onMount(() => {
		const urlDate = page.url.searchParams.get('date');
		if (urlDate) {
			const [y, m, d] = urlDate.split('-').map(Number);
			selectedDate = new Date(y, m - 1, d);
		}

		setTimeout(() => {
			floatReady = true;
			trigger('medium');
		}, 800);
	});

	function tapColor(colorName: string) {
		trigger('light');
		if (previewColor === colorName) {
			// Second tap — open full sheet
			sheetColor = { name: colorName, hex: COLOR_HEX[colorName] ?? '#ccc' };
			sheetOpen = true;
			previewColor = null;
		} else {
			// First tap — show inline preview
			previewColor = colorName;
		}
	}

	function openSheet(colorName: string) {
		trigger('medium');
		sheetColor = { name: colorName, hex: COLOR_HEX[colorName] ?? '#ccc' };
		sheetOpen = true;
		previewColor = null;
	}

	function forbiddenTap(el: HTMLElement) {
		trigger('warning');
		el.style.animation = 'wiggle 200ms ease-out';
		el.addEventListener('animationend', () => { el.style.animation = ''; }, { once: true });
	}

	function navTap() {
		trigger('selection');
	}

	let selectedDate = $state(new Date());
	let direction = $state(1);

	let info = $derived(getDayInfo(selectedDate));

	let dateLabel = $derived(() => {
		const d = selectedDate;
		const dayName = DAY_NAMES[d.getDay()];
		const month = MONTH_NAMES[d.getMonth()];
		const buddhistYear = d.getFullYear() + 543;
		return `วัน${dayName} ${d.getDate()} ${month} ${buddhistYear}`;
	});

	let isToday = $derived(() => {
		const now = new Date();
		return (
			selectedDate.getFullYear() === now.getFullYear() &&
			selectedDate.getMonth() === now.getMonth() &&
			selectedDate.getDate() === now.getDate()
		);
	});

	let dateNumber = $derived(selectedDate.getDate());

	function changeDate(delta: number) {
		navTap();
		direction = delta;
		sheetOpen = false;
		previewColor = null;
		const next = new Date(selectedDate);
		next.setDate(next.getDate() + delta);
		selectedDate = next;
	}

	function goToday() {
		navTap();
		direction = -1;
		sheetOpen = false;
		previewColor = null;
		selectedDate = new Date();
	}

	let dressColor = $derived(COLOR_HEX[info.mustWear[0]] ?? '#e5e7eb');
	let skirtColor = $derived(COLOR_HEX[info.mustWear[1] ?? info.mustWear[0]] ?? '#d1d5db');
	let accessoryColor = $derived(
		COLOR_HEX[info.mustWear[2] ?? info.optional[0] ?? info.mustWear[0]] ?? '#9ca3af'
	);

	let auroraColors = $derived(
		info.mustWear.map((c) => COLOR_HEX[c] ?? '#f59e0b').concat([COLOR_HEX[info.mustWear[0]] ?? '#f59e0b'])
	);

	const ELEMENT_EMOJI: Record<string, string> = {
		ไม้: '🌳', ไฟ: '🔥', ดิน: '🪨', ทอง: '✨', น้ำ: '💧'
	};

	let rasiElement = $derived(info.rasi.replace(/ใหญ่|เล็ก/, ''));
	let rasiEmoji = $derived(ELEMENT_EMOJI[rasiElement] ?? '');

	let sideBarColors = $derived(
		info.mustWear.map((c) => COLOR_HEX[c] ?? '#ccc')
	);

	// Edge swipe to change date
	let touchStartX = 0;
	let touchStartY = 0;
	let swiping = false;

	function handleTouchStart(e: TouchEvent) {
		touchStartX = e.touches[0].clientX;
		touchStartY = e.touches[0].clientY;
		swiping = true;
	}

	function handleTouchEnd(e: TouchEvent) {
		if (!swiping) return;
		swiping = false;
		const dx = e.changedTouches[0].clientX - touchStartX;
		const dy = e.changedTouches[0].clientY - touchStartY;
		if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) {
			changeDate(dx > 0 ? -1 : 1);
		}
	}
</script>

<div
	class="relative flex flex-col gap-4 overflow-hidden px-4 pb-24 pt-6"
	ontouchstart={handleTouchStart}
	ontouchend={handleTouchEnd}
>
	<!-- Big background date number — top left, rotated -->
	{#key dateNumber}
		<span
			class="pointer-events-none absolute -top-8 -left-4 z-0 select-none text-[18rem] md:text-[24rem] lg:text-[28rem] font-black leading-none text-amber-900/[0.05]"
			style="transform: rotate(-12deg);"
			in:fly={{ x: -60, duration: 400, easing: quintOut }}
			out:fade={{ duration: 150 }}
		>
			{dateNumber}
		</span>
	{/key}

	<!-- Side color bar — fixed to left edge of viewport on mobile, absolute inside card on desktop -->
	<div
		class="fixed top-0 bottom-16 left-0 z-40 flex w-3 flex-col overflow-hidden rounded-r-full shadow-md lg:absolute lg:top-0 lg:bottom-auto lg:h-full lg:max-h-[600px]"
		in:fly={{ x: -10, duration: 400, delay: 300, easing: quintOut }}
	>
		{#each sideBarColors as color, i}
			{@const theory = COLOR_THEORY[info.mustWear[i]]}
			<button
				onclick={() => tapColor(info.mustWear[i])}
				class="flex-1 transition-colors duration-500 active:brightness-110"
				style="background-color: {color};"
				aria-label={theory?.name ?? ''}
			></button>
		{/each}
	</div>

	<!-- Header -->
	<header class="relative text-center" in:fly={{ y: -20, duration: 400, easing: quintOut }}>
		<!-- Gear icon -->
		<button
			onclick={() => { trigger('light'); settingsOpen = true; }}
			class="absolute right-0 top-0 flex h-8 w-8 items-center justify-center rounded-full text-amber-400 transition-colors active:scale-90 active:text-amber-600"
			aria-label="ตั้งค่า"
		>
			<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<circle cx="12" cy="12" r="3" />
				<path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
			</svg>
		</button>

		<h1 class="text-2xl font-bold tracking-tight text-amber-900">
			ใส่<AuroraText colors={auroraColors} speed={0.8} class="text-2xl font-bold">สีไหนดี</AuroraText>
		</h1>
		<p class="mt-1 text-sm text-amber-700/70" in:fade={{ duration: 300, delay: 150 }}>
			{dateLabel()}
		</p>
		<p class="mt-0.5 text-xs text-amber-600/50" in:fade={{ duration: 300, delay: 200 }}>
			{info.rasi}
		</p>
	</header>

	<!-- Date Navigation -->
	<div
		class="flex items-center justify-center gap-3"
		in:scale={{ start: 0.8, duration: 300, delay: 200, easing: quintOut }}
	>
		<button
			onclick={() => changeDate(-1)}
			class="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition-transform active:scale-90"
			aria-label="วันก่อนหน้า"
		>
			<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
				<path d="M12.5 15L7.5 10L12.5 5" stroke="#92400e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</button>

		{#if !isToday()}
			<button
				onclick={goToday}
				class="rounded-full bg-amber-100 px-4 py-1.5 text-sm font-medium text-amber-800 shadow-sm transition-transform active:scale-95"
			>
				วันนี้
			</button>
		{:else}
			<span class="rounded-full bg-amber-500 px-4 py-1.5 text-sm font-medium text-white shadow-sm">
				วันนี้
			</span>
		{/if}

		<button
			onclick={() => changeDate(1)}
			class="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition-transform active:scale-90"
			aria-label="วันถัดไป"
		>
			<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
				<path d="M7.5 5L12.5 10L7.5 15" stroke="#92400e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</button>
	</div>

	<!-- Animated content keyed to date -->
	{#key selectedDate.getTime()}
		<div
			in:fly={{ x: direction * 30, duration: 300, easing: quintOut }}
			out:fade={{ duration: 150 }}
		>
			<!-- Hero section: stacked on mobile, side-by-side on tablet+ -->
			<div class="flex flex-col md:flex-row md:items-start md:gap-8">
				<!-- Silhouette -->
				<div class="relative flex justify-center md:shrink-0" in:heroReveal={{ delay: 250, duration: 500 }}>
					<div class="relative z-10 transition-all duration-500">
						<LadySilhouette {dressColor} {skirtColor} {accessoryColor} />
					</div>
				</div>

				<!-- Color sections -->
				<div class="flex-1">
					<!-- Lucky Colors -->
					<section class="mt-5 md:mt-0">
						<h2 class="mb-3 text-center md:text-left text-base font-semibold text-emerald-700">
							<span class="text-lucky" style="animation: shimmer 2s ease-in-out infinite;">&#9733;</span> สีมงคล
						</h2>
						<div class="flex flex-wrap justify-center md:justify-start gap-2.5">
							{#each info.mustWear as colorName, i}
								{@const hex = COLOR_HEX[colorName] ?? '#ccc'}
								{@const light = isLightColor(hex)}
								{@const theory = COLOR_THEORY[colorName]}
								{@const isActive = previewColor === colorName}
								<div class="relative" in:fly={{ y: 15, duration: 300, delay: 500 + i * 50, easing: quintOut }}>
									<button
										onclick={() => tapColor(colorName)}
										class="relative overflow-hidden rounded-full px-5 py-2.5 text-sm font-semibold shadow-md ring-1 transition-all duration-150 active:scale-[0.92] active:shadow-none {isActive ? 'ring-2 ring-amber-400 scale-105' : 'ring-black/5'}"
										style="background-color: {hex}; color: {light ? '#1c1917' : '#ffffff'};"
									>
										{colorName}
									</button>

									<!-- Floating preview (no layout shift) -->
									{#if isActive && theory}
										<div
											class="absolute top-full left-1/2 z-30 mt-2 w-56 -translate-x-1/2 rounded-2xl bg-white p-3 shadow-lg ring-1 ring-amber-100"
											in:scale={{ start: 0.9, duration: 200, easing: quintOut }}
											out:fade={{ duration: 100 }}
										>
											<p class="text-xs font-semibold text-amber-900">{theory.meaning}</p>
											<p class="mt-1 text-xs leading-relaxed text-amber-700">{theory.stylingTip}</p>
											<button
												onclick={() => openSheet(colorName)}
												class="mt-2 flex w-full items-center justify-center gap-1 rounded-full bg-amber-50 py-1.5 text-xs font-semibold text-amber-700 transition-colors active:bg-amber-100"
											>
												<svg width="12" height="12" viewBox="0 0 12 12" fill="none">
													<path d="M6 8L6 4M4 6L6 4L8 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
												</svg>
												ดูวงล้อสี
											</button>
										</div>
									{/if}
								</div>
							{/each}
						</div>
					</section>

					<!-- Forbidden Colors -->
					<section class="mt-5">
						<h2 class="mb-3 text-center md:text-left text-base font-semibold text-red-600">
							<span class="text-forbidden">&#10005;</span> ห้ามใส่
						</h2>
						<div class="flex flex-wrap justify-center md:justify-start gap-2">
							{#each info.forbidden as colorName, i}
								{@const hex = COLOR_HEX[colorName] ?? '#ccc'}
								{@const light = isLightColor(hex)}
								<button
									onclick={(e) => forbiddenTap(e.currentTarget)}
									class="relative rounded-full px-4 py-1.5 text-xs font-medium opacity-80 shadow-sm ring-1 ring-red-300 transition-all duration-150 active:scale-95"
									style="background-color: {hex}; color: {light ? '#1c1917' : '#ffffff'};"
									in:fly={{ y: 10, duration: 250, delay: 650 + i * 40, easing: quintOut }}
								>
									<span class="line-through decoration-red-500 decoration-2">{colorName}</span>
								</button>
							{/each}
						</div>
					</section>

					<!-- Optional Colors -->
					<section class="mt-5">
						<h2 class="mb-3 text-center md:text-left text-base font-semibold text-amber-600">
							<span class="text-optional">&#9675;</span> ใส่ได้
						</h2>
						<div class="flex flex-wrap justify-center md:justify-start gap-2">
							{#each info.optional as colorName, i}
								{@const hex = COLOR_HEX[colorName] ?? '#ccc'}
								{@const light = isLightColor(hex)}
								{@const theory = COLOR_THEORY[colorName]}
								{@const isActive = previewColor === colorName}
								<div class="relative" in:fly={{ y: 10, duration: 250, delay: 750 + i * 40, easing: quintOut }}>
									<button
										onclick={() => tapColor(colorName)}
										class="rounded-full px-4 py-2 text-sm font-semibold opacity-75 shadow-sm ring-1 transition-all duration-150 active:scale-95 {isActive ? 'ring-2 ring-amber-400 scale-105 opacity-100' : 'ring-black/5'}"
										style="background-color: {hex}; color: {light ? '#1c1917' : '#ffffff'};"
									>
										{colorName}
									</button>

									{#if isActive && theory}
										<div
											class="absolute top-full left-1/2 z-30 mt-2 w-52 -translate-x-1/2 rounded-2xl bg-white p-3 shadow-lg ring-1 ring-amber-100"
											in:scale={{ start: 0.9, duration: 200, easing: quintOut }}
											out:fade={{ duration: 100 }}
										>
											<p class="text-xs font-semibold text-amber-900">{theory.meaning}</p>
											<p class="mt-1 text-xs leading-relaxed text-amber-700">{theory.stylingTip}</p>
											<button
												onclick={() => openSheet(colorName)}
												class="mt-2 flex w-full items-center justify-center gap-1 rounded-full bg-amber-50 py-1.5 text-xs font-semibold text-amber-700 transition-colors active:bg-amber-100"
											>
												<svg width="12" height="12" viewBox="0 0 12 12" fill="none">
													<path d="M6 8L6 4M4 6L6 4L8 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
												</svg>
												ดูวงล้อสี
											</button>
										</div>
									{/if}
								</div>
							{/each}
						</div>
					</section>
				</div>
			</div>
		</div>
	{/key}
</div>


{#if sheetColor}
	<ColorSheet
		open={sheetOpen}
		colorName={sheetColor.name}
		hex={sheetColor.hex}
		theory={COLOR_THEORY[sheetColor.name]}
		onOpenChange={(v) => { sheetOpen = v; }}
	/>
{/if}

<SettingsSheet
	open={settingsOpen}
	onOpenChange={(v) => { settingsOpen = v; }}
/>
