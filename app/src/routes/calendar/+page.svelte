<script lang="ts">
	import { goto } from '$app/navigation';
	import { getDayInfo } from '$lib/engine/rasi';
	import { COLOR_HEX } from '$lib/engine/colors';
	import { createWebHaptics } from 'web-haptics/svelte';
	import { onDestroy } from 'svelte';
	import { scale, fly, fade } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';

	const { trigger, destroy } = createWebHaptics();
	onDestroy(destroy);

	let direction = $state(1);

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

	const DAY_HEADERS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

	const today = new Date();
	const todayStr = formatDate(today);

	let currentYear = $state(today.getFullYear());
	let currentMonth = $state(today.getMonth());

	let thaiYear = $derived(currentYear + 543);
	let monthName = $derived(THAI_MONTHS[currentMonth]);

	let calendarDays = $derived(buildCalendarDays(currentYear, currentMonth));

	function formatDate(d: Date): string {
		const y = d.getFullYear();
		const m = String(d.getMonth() + 1).padStart(2, '0');
		const day = String(d.getDate()).padStart(2, '0');
		return `${y}-${m}-${day}`;
	}

	interface CalendarCell {
		date: number;
		dateStr: string;
		isCurrentMonth: boolean;
		isToday: boolean;
		colors: string[];
	}

	function buildCalendarDays(year: number, month: number): CalendarCell[] {
		const firstDay = new Date(year, month, 1);
		const startDow = firstDay.getDay();
		const daysInMonth = new Date(year, month + 1, 0).getDate();

		const cells: CalendarCell[] = [];

		// Leading empty cells for alignment
		for (let i = 0; i < startDow; i++) {
			cells.push({
				date: 0,
				dateStr: '',
				isCurrentMonth: false,
				isToday: false,
				colors: []
			});
		}

		for (let d = 1; d <= daysInMonth; d++) {
			const dateObj = new Date(year, month, d);
			const dateStr = formatDate(dateObj);
			const info = getDayInfo(dateObj);
			const colors = info.mustWear.slice(0, 3).map((c) => COLOR_HEX[c] ?? '#d1d5db');

			cells.push({
				date: d,
				dateStr,
				isCurrentMonth: true,
				isToday: dateStr === todayStr,
				colors
			});
		}

		return cells;
	}

	function prevMonth() {
		direction = -1;
		if (currentMonth === 0) {
			currentMonth = 11;
			currentYear = currentYear - 1;
		} else {
			currentMonth = currentMonth - 1;
		}
	}

	function nextMonth() {
		direction = 1;
		if (currentMonth === 11) {
			currentMonth = 0;
			currentYear = currentYear + 1;
		} else {
			currentMonth = currentMonth + 1;
		}
	}

	function selectDate(dateStr: string) {
		trigger('light');
		goto(`/?date=${dateStr}`);
	}
</script>

<div class="flex flex-col gap-4 px-4 py-6">
	<!-- Header with navigation -->
	<div class="flex items-center justify-between">
		<button
			onclick={prevMonth}
			class="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 shadow-sm active:scale-95"
			aria-label="เดือนก่อน"
		>
			<svg class="h-5 w-5 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
			</svg>
		</button>

		<h1 class="text-2xl font-bold tracking-tight text-amber-900">
			{monthName} {thaiYear}
		</h1>

		<button
			onclick={nextMonth}
			class="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 shadow-sm active:scale-95"
			aria-label="เดือนถัดไป"
		>
			<svg class="h-5 w-5 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
			</svg>
		</button>
	</div>

	<!-- Day-of-week headers -->
	<div class="grid grid-cols-7 gap-1 md:gap-2 text-center">
		{#each DAY_HEADERS as dayName}
			<div class="py-1 text-xs md:text-sm font-medium text-amber-600">
				{dayName}
			</div>
		{/each}
	</div>

	<!-- Calendar grid -->
	{#key currentMonth + '-' + currentYear}
		<div
			class="grid grid-cols-7 gap-1 md:gap-2"
			in:fly={{ x: direction * 30, duration: 300, easing: quintOut }}
			out:fade={{ duration: 150 }}
		>
			{#each calendarDays as cell, i}
				{#if cell.isCurrentMonth}
					<button
						in:scale={{ start: 0.8, duration: 200, delay: 100 + i * 8, easing: quintOut }}
						onclick={() => selectDate(cell.dateStr)}
						class="flex aspect-square flex-col items-center justify-center gap-0.5 rounded-xl transition-transform active:scale-95
							{cell.isToday
								? 'bg-amber-100 ring-2 ring-amber-400 shadow-md'
								: 'bg-white/70 shadow-sm hover:bg-white'}"
					>
						<span
							class="text-sm md:text-base font-medium
								{cell.isToday ? 'text-amber-900' : 'text-gray-700'}"
						>
							{cell.date}
						</span>
						<div class="flex gap-0.5{cell.isToday ? ' dot-pulse-container' : ''}">
							{#each cell.colors as hex}
								<span
									class="h-1.5 w-1.5 md:h-2 md:w-2 rounded-full shadow-sm"
									style:background-color={hex}
								></span>
							{/each}
						</div>
					</button>
				{:else}
					<div class="aspect-square"></div>
				{/if}
			{/each}
		</div>
	{/key}

	<!-- Back to today link -->
	<div class="flex justify-center pt-2">
		<a
			href="/"
			class="rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-amber-700 shadow-sm transition-transform active:scale-95"
		>
			กลับหน้าหลัก
		</a>
	</div>
</div>

<style>
	.dot-pulse-container {
		animation: dot-pulse 2s ease-in-out infinite;
	}
</style>
