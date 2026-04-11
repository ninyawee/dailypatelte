<script lang="ts">
	import { onMount } from 'svelte';
	import { COLOR_HEX, isLightColor } from '$lib/engine/colors';
	import { COLOR_THEORY, getHarmonyLabel } from '$lib/engine/color-theory';
	import { createWebHaptics } from 'web-haptics/svelte';
	import { onDestroy } from 'svelte';
	import { scale, fade } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';

	type Props = {
		highlightColors?: string[];
		forbiddenColors?: string[];
	};

	const { highlightColors = [], forbiddenColors = [] }: Props = $props();

	const { trigger, destroy } = createWebHaptics();
	onDestroy(destroy);

	let wheelEl: HTMLDivElement;

	// Wheel state
	let rotation = $state(0);
	let isDragging = $state(false);
	let selectedSegment = $state<number | null>(null);
	let velocity = $state(0);
	let animFrame = 0;

	// Touch tracking
	let lastAngle = 0;
	let lastTime = 0;
	let centerX = 0;
	let centerY = 0;
	let lastSegmentIndex = 0;

	function getCurrentSegmentIndex(rot: number): number {
		return Math.floor(((rot % 360 + 360) % 360) / 30);
	}

	function tickIfCrossed(rot: number) {
		const seg = getCurrentSegmentIndex(rot);
		if (seg !== lastSegmentIndex) {
			lastSegmentIndex = seg;
			trigger('light');
		}
	}

	const SEGMENTS = [
		{ angle: 0, hex: '#991b1b', name: 'แดงเข้ม', thaiKey: 'แดงเข้ม' },
		{ angle: 30, hex: '#f472b6', name: 'ชมพู', thaiKey: 'ชมพู' },
		{ angle: 60, hex: '#f97316', name: 'ส้ม', thaiKey: 'ส้ม' },
		{ angle: 90, hex: '#ca8a04', name: 'เหลืองเข้ม', thaiKey: 'เหลืองเข้ม' },
		{ angle: 120, hex: '#fef08a', name: 'เหลืองอ่อน', thaiKey: 'เหลืองอ่อน' },
		{ angle: 150, hex: '#fef3c7', name: 'ครีม', thaiKey: 'ครีม' },
		{ angle: 180, hex: '#166534', name: 'เขียวเข้ม', thaiKey: 'เขียวเข้ม' },
		{ angle: 210, hex: '#86efac', name: 'เขียวอ่อน', thaiKey: 'เขียวอ่อน' },
		{ angle: 240, hex: '#1e3a8a', name: 'น้ำเงิน', thaiKey: 'น้ำเงิน' },
		{ angle: 270, hex: '#3b82f6', name: 'น้ำเงินสดใส', thaiKey: 'น้ำเงินสดใส' },
		{ angle: 300, hex: '#581c87', name: 'ม่วงเข้ม', thaiKey: 'ม่วงเข้ม' },
		{ angle: 330, hex: '#c084fc', name: 'ม่วงอ่อน', thaiKey: 'ม่วงอ่อน' },
	];

	const SIZE = 300;
	const R = SIZE / 2;
	const OUTER_R = R - 20;
	const INNER_R = R - 65;
	const MID_R = (OUTER_R + INNER_R) / 2;
	const LABEL_R = (OUTER_R + INNER_R) / 2;
	const MARKER_R = OUTER_R + 12;

	function polarToXY(angle: number, radius: number): { x: number; y: number } {
		const rad = ((angle - 90) * Math.PI) / 180;
		return { x: R + radius * Math.cos(rad), y: R + radius * Math.sin(rad) };
	}

	function arcPath(startAngle: number, endAngle: number, outer: number, inner: number): string {
		const s1 = polarToXY(startAngle, outer);
		const e1 = polarToXY(endAngle, outer);
		const s2 = polarToXY(endAngle, inner);
		const e2 = polarToXY(startAngle, inner);
		return `M${s1.x},${s1.y} A${outer},${outer} 0 0 1 ${e1.x},${e1.y} L${s2.x},${s2.y} A${inner},${inner} 0 0 0 ${e2.x},${e2.y} Z`;
	}

	function getAngleFromPoint(clientX: number, clientY: number): number {
		const dx = clientX - centerX;
		const dy = clientY - centerY;
		return (Math.atan2(dy, dx) * 180) / Math.PI;
	}

	function updateCenter() {
		if (!wheelEl) return;
		const rect = wheelEl.getBoundingClientRect();
		centerX = rect.left + rect.width / 2;
		centerY = rect.top + rect.height / 2;
	}

	function handlePointerDown(e: PointerEvent) {
		updateCenter();
		isDragging = true;
		velocity = 0;
		cancelAnimationFrame(animFrame);
		lastAngle = getAngleFromPoint(e.clientX, e.clientY);
		lastTime = Date.now();
		(e.target as HTMLElement).setPointerCapture(e.pointerId);
	}

	function handlePointerMove(e: PointerEvent) {
		if (!isDragging) return;
		const angle = getAngleFromPoint(e.clientX, e.clientY);
		let delta = angle - lastAngle;
		if (delta > 180) delta -= 360;
		if (delta < -180) delta += 360;

		rotation += delta;
		tickIfCrossed(rotation);

		const now = Date.now();
		const dt = now - lastTime;
		if (dt > 0) {
			velocity = delta / dt * 16; // normalize to ~frame rate
		}

		lastAngle = angle;
		lastTime = now;
	}

	function handlePointerUp() {
		isDragging = false;
		// Momentum spin
		if (Math.abs(velocity) > 0.5) {
			trigger('light');
			spinWithMomentum();
		}
	}

	function spinWithMomentum() {
		const friction = 0.96;
		function tick() {
			if (Math.abs(velocity) < 0.1) {
				velocity = 0;
				return;
			}
			rotation += velocity;
			tickIfCrossed(rotation);
			velocity *= friction;
			animFrame = requestAnimationFrame(tick);
		}
		animFrame = requestAnimationFrame(tick);
	}

	function handleSegmentTap(index: number, e: MouseEvent) {
		e.stopPropagation();
		trigger('light');
		selectedSegment = selectedSegment === index ? null : index;
	}

	function isHighlighted(thaiKey: string): boolean {
		return highlightColors.includes(thaiKey);
	}

	function isForbidden(thaiKey: string): boolean {
		return forbiddenColors.includes(thaiKey);
	}

	let selectedInfo = $derived(
		selectedSegment !== null ? {
			segment: SEGMENTS[selectedSegment],
			theory: COLOR_THEORY[SEGMENTS[selectedSegment].thaiKey]
		} : null
	);

	onMount(() => {
		return () => {
			cancelAnimationFrame(animFrame);
		};
	});
</script>

<div class="flex flex-col items-center gap-4">
	<!-- Wheel -->
	<div
		bind:this={wheelEl}
		class="relative touch-none select-none"
		style="width: {SIZE}px; height: {SIZE}px;"
		onpointerdown={handlePointerDown}
		onpointermove={handlePointerMove}
		onpointerup={handlePointerUp}
		onpointercancel={handlePointerUp}
		role="img"
		aria-label="interactive color wheel"
	>
		<svg
			viewBox="0 0 {SIZE} {SIZE}"
			width={SIZE}
			height={SIZE}
			class="drop-shadow-lg"
			style="transform: rotate({rotation}deg); transition: {isDragging ? 'none' : 'transform 50ms linear'};"
		>
			{#each SEGMENTS as segment, i}
				{@const highlighted = isHighlighted(segment.thaiKey)}
				{@const forbidden = isForbidden(segment.thaiKey)}
				{@const selected = selectedSegment === i}

				<!-- Segment -->
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<path
					d={arcPath(segment.angle, segment.angle + 30, selected ? OUTER_R + 4 : OUTER_R, INNER_R)}
					fill={segment.hex}
					stroke="white"
					stroke-width={selected ? 2 : 0.5}
					opacity={forbidden ? 0.3 : 1}
					class="cursor-pointer"
					onclick={(e) => handleSegmentTap(i, e)}
				/>

				<!-- Lucky star marker -->
				{#if highlighted}
					{@const starPos = polarToXY(segment.angle + 15, MARKER_R)}
					<text
						x={starPos.x}
						y={starPos.y}
						text-anchor="middle"
						dominant-baseline="middle"
						class="fill-amber-500 text-xs pointer-events-none"
						style="animation: shimmer 2s ease-in-out infinite;"
					>&#9733;</text>
				{/if}

				<!-- Forbidden X marker -->
				{#if forbidden}
					{@const xPos = polarToXY(segment.angle + 15, MID_R)}
					<text
						x={xPos.x}
						y={xPos.y}
						text-anchor="middle"
						dominant-baseline="middle"
						class="fill-red-500 text-sm font-bold pointer-events-none"
					>&#10005;</text>
				{/if}

				<!-- Label -->
				{@const labelPos = polarToXY(segment.angle + 15, LABEL_R)}
				{@const labelLight = isLightColor(segment.hex)}
				<text
					x={labelPos.x}
					y={labelPos.y}
					text-anchor="middle"
					dominant-baseline="middle"
					class="pointer-events-none text-[8px] font-semibold"
					fill={labelLight ? '#1c1917' : '#ffffff'}
					style="transform: rotate({-(rotation)}deg); transform-origin: {labelPos.x}px {labelPos.y}px;"
				>
					{segment.name.length > 4 ? segment.name.slice(0, 4) + '..' : segment.name}
				</text>
			{/each}

			<!-- Center circle -->
			<circle cx={R} cy={R} r={INNER_R - 4} fill="white" />

			<!-- Center pointer (fixed, doesn't rotate) -->
			<text
				x={R}
				y={R}
				text-anchor="middle"
				dominant-baseline="middle"
				class="fill-amber-800 text-xs font-bold"
				style="transform: rotate({-rotation}deg); transform-origin: {R}px {R}px;"
			>
				หมุนเลย
			</text>
		</svg>

		<!-- Top indicator arrow -->
		<div class="absolute -top-2 left-1/2 -translate-x-1/2">
			<svg width="16" height="12" viewBox="0 0 16 12">
				<polygon points="8,0 0,12 16,12" fill="#92400e" />
			</svg>
		</div>
	</div>

	<!-- Selected color info card -->
	{#if selectedInfo}
		{@const { segment, theory } = selectedInfo}
		<div
			class="w-full max-w-xs rounded-2xl bg-white p-4 shadow-lg ring-1 ring-amber-100"
			in:scale={{ start: 0.9, duration: 200, easing: quintOut }}
			out:fade={{ duration: 100 }}
		>
			<div class="flex items-center gap-3">
				<div
					class="h-10 w-10 shrink-0 rounded-xl shadow-sm"
					style="background-color: {segment.hex};"
				></div>
				<div>
					<p class="text-sm font-bold text-amber-900">{segment.name}</p>
					{#if theory}
						<p class="text-xs text-amber-600">{theory.meaning}</p>
					{/if}
				</div>
				{#if isHighlighted(segment.thaiKey)}
					<span class="ml-auto rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">มงคล</span>
				{/if}
				{#if isForbidden(segment.thaiKey)}
					<span class="ml-auto rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">ห้าม</span>
				{/if}
			</div>
			{#if theory}
				<p class="mt-2 text-xs leading-relaxed text-amber-700">{theory.stylingTip}</p>
				<div class="mt-2 flex flex-wrap gap-1">
					{#each theory.pairsWith as pair}
						{@const pairHex = COLOR_HEX[pair]}
						{#if pairHex}
							<span
								class="rounded-full px-2 py-0.5 text-xs font-medium shadow-sm"
								style="background-color: {pairHex}; color: {isLightColor(pairHex) ? '#1c1917' : '#fff'};"
							>{pair}</span>
						{:else}
							<span class="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">{pair}</span>
						{/if}
					{/each}
				</div>
			{/if}
		</div>
	{/if}
</div>
