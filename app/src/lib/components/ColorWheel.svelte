<script lang="ts">
	import type { ColorHarmony } from '$lib/engine/color-theory';

	type Props = {
		activeColor?: string;
		pairColors?: string[];
		harmony?: ColorHarmony;
		size?: number;
	};

	const { activeColor = '#f59e0b', pairColors = [], harmony, size = 180 }: Props = $props();

	const WHEEL_COLORS = [
		{ angle: 0, hex: '#ef4444' },      // red
		{ angle: 30, hex: '#f97316' },     // orange
		{ angle: 60, hex: '#eab308' },     // yellow
		{ angle: 90, hex: '#84cc16' },     // yellow-green
		{ angle: 120, hex: '#22c55e' },    // green
		{ angle: 150, hex: '#14b8a6' },    // teal
		{ angle: 180, hex: '#06b6d4' },    // cyan
		{ angle: 210, hex: '#3b82f6' },    // blue
		{ angle: 240, hex: '#6366f1' },    // indigo
		{ angle: 270, hex: '#8b5cf6' },    // violet
		{ angle: 300, hex: '#d946ef' },    // magenta
		{ angle: 330, hex: '#ec4899' },    // pink
	];

	let r = $derived(size / 2);
	let outerR = $derived(r - 4);
	let innerR = $derived(r - 28);
	let midR = $derived((outerR + innerR) / 2);

	function findClosestAngle(hex: string): number {
		const target = hexToHsl(hex);
		return target.h;
	}

	function hexToHsl(hex: string): { h: number; s: number; l: number } {
		const rr = parseInt(hex.slice(1, 3), 16) / 255;
		const gg = parseInt(hex.slice(3, 5), 16) / 255;
		const bb = parseInt(hex.slice(5, 7), 16) / 255;
		const max = Math.max(rr, gg, bb);
		const min = Math.min(rr, gg, bb);
		const l = (max + min) / 2;
		if (max === min) return { h: 0, s: 0, l };
		const d = max - min;
		const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
		let h = 0;
		if (max === rr) h = ((gg - bb) / d + (gg < bb ? 6 : 0)) / 6;
		else if (max === gg) h = ((bb - rr) / d + 2) / 6;
		else h = ((rr - gg) / d + 4) / 6;
		return { h: h * 360, s, l };
	}

	function polarToXY(angle: number, radius: number): { x: number; y: number } {
		const rad = ((angle - 90) * Math.PI) / 180;
		return { x: r + radius * Math.cos(rad), y: r + radius * Math.sin(rad) };
	}

	let activeAngle = $derived(findClosestAngle(activeColor));
	let pairAngles = $derived(pairColors.map((c) => ({ hex: c, angle: findClosestAngle(c) })));
	let activePos = $derived(polarToXY(activeAngle, midR));

	function arcPath(startAngle: number, endAngle: number, outer: number, inner: number): string {
		const s1 = polarToXY(startAngle, outer);
		const e1 = polarToXY(endAngle, outer);
		const s2 = polarToXY(endAngle, inner);
		const e2 = polarToXY(startAngle, inner);
		const large = endAngle - startAngle > 180 ? 1 : 0;
		return `M${s1.x},${s1.y} A${outer},${outer} 0 ${large} 1 ${e1.x},${e1.y} L${s2.x},${s2.y} A${inner},${inner} 0 ${large} 0 ${e2.x},${e2.y} Z`;
	}

	function harmonyLine(fromAngle: number, toAngle: number): string {
		const p1 = polarToXY(fromAngle, midR);
		const p2 = polarToXY(toAngle, midR);
		return `M${p1.x},${p1.y} L${p2.x},${p2.y}`;
	}
</script>

<svg viewBox="0 0 {size} {size}" width={size} height={size} class="drop-shadow-sm">
	<!-- Color wheel segments -->
	{#each WHEEL_COLORS as segment, i}
		{@const next = WHEEL_COLORS[(i + 1) % WHEEL_COLORS.length]}
		<path
			d={arcPath(segment.angle, segment.angle + 30, outerR, innerR)}
			fill={segment.hex}
			opacity="0.85"
			stroke="white"
			stroke-width="0.5"
		/>
	{/each}

	<!-- Inner circle (white center) -->
	<circle cx={r} cy={r} r={innerR - 2} fill="white" opacity="0.95" />

	<!-- Harmony lines from active to pairs -->
	{#each pairAngles as pair}
		<path
			d={harmonyLine(activeAngle, pair.angle)}
			stroke={pair.hex}
			stroke-width="2"
			stroke-dasharray="4 3"
			opacity="0.6"
			fill="none"
		/>
	{/each}

	<!-- Pair color dots on wheel -->
	{#each pairAngles as pair}
		{@const pos = polarToXY(pair.angle, midR)}
		<circle cx={pos.x} cy={pos.y} r="7" fill={pair.hex} stroke="white" stroke-width="2" />
	{/each}

	<!-- Active color dot (larger) -->
	<circle cx={activePos.x} cy={activePos.y} r="10" fill={activeColor} stroke="white" stroke-width="3">
		<animate attributeName="r" values="10;12;10" dur="2s" repeatCount="indefinite" />
	</circle>

	<!-- Center label -->
	{#if harmony}
		{@const labels: Record<string, string> = {
			complementary: 'ตรงข้าม',
			analogous: 'ข้างเคียง',
			monochromatic: 'สีเดียว',
			triadic: 'สามสี',
			neutral: 'กลาง'
		}}
		<text x={r} y={r + 1} text-anchor="middle" dominant-baseline="middle" class="fill-amber-800 text-[11px] font-semibold">
			{labels[harmony]}
		</text>
	{/if}
</svg>
