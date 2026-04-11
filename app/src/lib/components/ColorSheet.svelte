<script lang="ts">
	import * as Sheet from '$lib/components/ui/sheet';
	import { isLightColor, COLOR_HEX } from '$lib/engine/colors';
	import { type ColorTheory, getHarmonyLabel, PROPORTION_RULE } from '$lib/engine/color-theory';
	import ColorWheel from '$lib/components/ColorWheel.svelte';

	type Props = {
		open: boolean;
		colorName: string;
		hex: string;
		theory: ColorTheory | undefined;
		onOpenChange: (open: boolean) => void;
	};

	let { open, colorName, hex, theory, onOpenChange }: Props = $props();

	let light = $derived(isLightColor(hex));

	const TEMP_LABELS: Record<string, string> = {
		warm: 'โทนอุ่น',
		cool: 'โทนเย็น',
		neutral: 'โทนกลาง'
	};

	const TEMP_ICONS: Record<string, string> = {
		warm: '🌞',
		cool: '❄️',
		neutral: '⚖️'
	};
</script>

<Sheet.Root {open} {onOpenChange}>
	<Sheet.Content side="bottom" class="max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t-0" showCloseButton={false}>
		<!-- Drag handle -->
		<div class="flex justify-center pt-1 pb-2">
			<div class="h-1.5 w-12 rounded-full bg-gray-300"></div>
		</div>

		<Sheet.Header class="p-0 px-4">
			<!-- Color hero -->
			<div
				class="flex flex-col items-center rounded-2xl px-6 py-6"
				style="background-color: {hex};"
			>
				<Sheet.Title
					class="text-3xl font-bold"
					style="color: {light ? '#1c1917' : '#ffffff'};"
				>
					{colorName}
				</Sheet.Title>
				{#if theory}
					<Sheet.Description
						class="mt-1 text-base font-medium opacity-80"
						style="color: {light ? '#44403c' : '#e7e5e4'};"
					>
						{theory.meaning}
					</Sheet.Description>
					<div class="mt-2 flex gap-2">
						<span
							class="rounded-full px-2.5 py-0.5 text-xs font-medium"
							style="background-color: {light ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)'}; color: {light ? '#1c1917' : '#ffffff'};"
						>
							{TEMP_ICONS[theory.temperature]} {TEMP_LABELS[theory.temperature]}
						</span>
						<span
							class="rounded-full px-2.5 py-0.5 text-xs font-medium"
							style="background-color: {light ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)'}; color: {light ? '#1c1917' : '#ffffff'};"
						>
							{getHarmonyLabel(theory.harmony)}
						</span>
					</div>
				{/if}
			</div>
		</Sheet.Header>

		{#if theory}
			<div class="space-y-5 px-6 pt-5 pb-10">
				<!-- Styling tip -->
				<div>
					<h3 class="text-sm font-semibold text-amber-900">แต่งตัวยังไง</h3>
					<p class="mt-1 text-sm leading-relaxed text-amber-700">
						{theory.stylingTip}
					</p>
				</div>

				<!-- Pairs with -->
				<div>
					<h3 class="mb-2 text-sm font-semibold text-amber-900">จับคู่กับ</h3>
					<div class="flex flex-wrap gap-2">
						{#each theory.pairsWith as pair}
							{@const pairHex = COLOR_HEX[pair]}
							{#if pairHex}
								<span
									class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium shadow-sm ring-1 ring-black/5"
									style="background-color: {pairHex}; color: {isLightColor(pairHex) ? '#1c1917' : '#ffffff'};"
								>
									{pair}
								</span>
							{:else}
								<span class="rounded-full bg-gradient-to-r from-amber-100 to-pink-100 px-3 py-1.5 text-xs font-medium text-amber-800 shadow-sm">
									{pair}
								</span>
							{/if}
						{/each}
					</div>
				</div>

				<!-- Color wheel -->
				<div class="flex flex-col items-center">
					<h3 class="mb-2 self-start text-sm font-semibold text-amber-900">วงล้อสี</h3>
					<ColorWheel
						activeColor={hex}
						pairColors={theory.pairsWith
							.filter((p) => COLOR_HEX[p])
							.map((p) => COLOR_HEX[p])}
						harmony={theory.harmony}
					/>
				</div>

				<!-- 60-30-10 rule -->
				<div>
					<h3 class="mb-2 text-sm font-semibold text-amber-900">กฎ 60-30-10</h3>
					<div class="flex gap-1.5 overflow-hidden rounded-xl">
						<div class="flex h-8 flex-[6] items-center justify-center rounded-l-xl bg-amber-100 text-xs font-semibold text-amber-800">
							{PROPORTION_RULE.dominant.percent}% {PROPORTION_RULE.dominant.label}
						</div>
						<div class="flex h-8 flex-[3] items-center justify-center bg-amber-200 text-xs font-semibold text-amber-900">
							{PROPORTION_RULE.secondary.percent}% {PROPORTION_RULE.secondary.label}
						</div>
						<div class="flex h-8 flex-1 items-center justify-center rounded-r-xl text-xs font-bold text-white" style="background-color: {hex};">
							{PROPORTION_RULE.accent.percent}%
						</div>
					</div>
					<p class="mt-1.5 text-xs leading-relaxed text-amber-600">
						{PROPORTION_RULE.dominant.description} / {PROPORTION_RULE.secondary.description} / {PROPORTION_RULE.accent.description}
					</p>
				</div>

				<!-- Psychology -->
				<div>
					<h3 class="text-sm font-semibold text-amber-900">จิตวิทยาสี</h3>
					<p class="mt-1 text-sm leading-relaxed text-amber-700">
						{theory.psychology}
					</p>
				</div>

				<!-- Element -->
				<div class="flex items-center gap-2">
					<span class="text-sm font-semibold text-amber-900">ธาตุ</span>
					<span class="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800">
						{theory.element}
					</span>
				</div>
			</div>
		{:else}
			<div class="px-6 pt-5 pb-10">
				<p class="text-sm text-amber-600">ไม่มีข้อมูลเพิ่มเติม</p>
			</div>
		{/if}
	</Sheet.Content>
</Sheet.Root>
