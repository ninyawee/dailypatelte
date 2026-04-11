<script lang="ts">
	import { onDestroy } from 'svelte';
	import { page } from '$app/state';
	import { createWebHaptics } from 'web-haptics/svelte';

	const { trigger, destroy } = createWebHaptics();
	onDestroy(destroy);

	const tabs = [
		{
			label: 'วันนี้',
			href: '/',
			icon: 'home'
		},
		{
			label: 'ปฏิทิน',
			href: '/calendar',
			icon: 'calendar'
		},
		{
			label: 'แพ็คกระเป๋า',
			href: '/trip',
			icon: 'suitcase'
		},
		{
			label: 'วงล้อสี',
			href: '/wheel',
			icon: 'wheel'
		}
	] as const;

	function isActive(href: string): boolean {
		if (href === '/') return page.url.pathname === '/';
		return page.url.pathname.startsWith(href);
	}

	const activeIndex: number = $derived.by(() => {
		const pathname = page.url.pathname;
		if (pathname === '/') return 0;
		if (pathname.startsWith('/calendar')) return 1;
		if (pathname.startsWith('/trip')) return 2;
		if (pathname.startsWith('/wheel')) return 3;
		return 0;
	});

	function handleTabClick(): void {
		trigger('selection');
	}
</script>

<nav
	class="fixed bottom-0 left-1/2 z-50 w-full max-w-md md:max-w-xl lg:max-w-xl -translate-x-1/2 border-t border-amber-200 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:rounded-t-2xl lg:shadow-lg"
>
	<div
		class="pointer-events-none absolute top-0 left-0 w-1/4"
		style="transition: transform 250ms cubic-bezier(0.25, 1, 0.5, 1); transform: translateX({activeIndex * 100}%);"
	>
		<div class="mx-auto h-1 w-6 rounded-full bg-amber-500"></div>
	</div>
	<div class="flex items-center justify-around">
	{#each tabs as tab}
		{@const active = isActive(tab.href)}
		<a
			href={tab.href}
			onclick={handleTabClick}
			class="flex flex-1 flex-col items-center gap-0.5 py-2 transition-colors {active
				? 'text-amber-600'
				: 'text-gray-400 hover:text-gray-600'}"
		>
			{#if tab.icon === 'home'}
				<svg
					width="24"
					height="24"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width={active ? 2.5 : 2}
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="M3 12L12 3l9 9" />
					<path d="M5 10v9a1 1 0 001 1h3v-5h6v5h3a1 1 0 001-1v-9" />
				</svg>
			{:else if tab.icon === 'calendar'}
				<svg
					width="24"
					height="24"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width={active ? 2.5 : 2}
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<rect x="3" y="4" width="18" height="18" rx="2" />
					<line x1="16" y1="2" x2="16" y2="6" />
					<line x1="8" y1="2" x2="8" y2="6" />
					<line x1="3" y1="10" x2="21" y2="10" />
				</svg>
			{:else if tab.icon === 'suitcase'}
				<svg
					width="24"
					height="24"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width={active ? 2.5 : 2}
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<rect x="3" y="8" width="18" height="13" rx="2" />
					<path d="M8 8V5a2 2 0 012-2h4a2 2 0 012 2v3" />
					<line x1="3" y1="14" x2="21" y2="14" />
				</svg>
			{:else if tab.icon === 'wheel'}
				<svg
					width="24"
					height="24"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width={active ? 2.5 : 2}
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<circle cx="12" cy="12" r="9" />
					<circle cx="12" cy="12" r="3" />
					<line x1="12" y1="3" x2="12" y2="9" />
					<line x1="12" y1="15" x2="12" y2="21" />
					<line x1="3" y1="12" x2="9" y2="12" />
					<line x1="15" y1="12" x2="21" y2="12" />
				</svg>
			{/if}
			<span class="text-[10px] font-medium">{tab.label}</span>
		</a>
	{/each}
	</div>
</nav>
