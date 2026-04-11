<script lang="ts">
	import '../app.css';
	import BottomNav from '$lib/components/BottomNav.svelte';
	import KawaiiCat from '$lib/components/KawaiiCat.svelte';
	import PwaSetup from '$lib/components/PwaSetup.svelte';
	import { page } from '$app/state';
	import { fade } from 'svelte/transition';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@300;400;500;600;700&display=swap"
		rel="stylesheet"
	/>
	<link rel="icon" type="image/png" href="/favicon.png" />
	<link rel="apple-touch-icon" href="/icon-192.png" />
	<meta name="theme-color" content="#fefce8" />
	<title>ใส่สีไหนดี</title>
	<meta name="description" content="อย่าเยอะผู้ไม่รอ 😤💅✨" />
	<meta property="og:title" content="ใส่สีไหนดี" />
	<meta property="og:description" content="อย่าเยอะผู้ไม่รอ 😤💅✨" />
	<meta property="og:image" content="/og-image.png" />
	<meta property="og:type" content="website" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="ใส่สีไหนดี" />
	<meta name="twitter:description" content="อย่าเยอะผู้ไม่รอ 😤💅✨" />
	<meta name="twitter:image" content="/og-image.png" />
</svelte:head>

<!-- Desktop: centered card. Mobile: full width -->
<div class="mx-auto min-h-dvh max-w-md md:max-w-xl lg:flex lg:max-w-3xl lg:items-start lg:justify-center lg:px-8 lg:pt-8">
	<!-- Main content area -->
	<div class="relative w-full lg:rounded-3xl lg:bg-white/60 lg:shadow-xl lg:ring-1 lg:ring-amber-100 lg:backdrop-blur-sm">
		{#key page.url.pathname}
			<div in:fade={{ duration: 200, delay: 100 }} out:fade={{ duration: 100 }}>
				{@render children()}
			</div>
		{/key}

		<!-- Cat: fixed corner on mobile, inside card bottom-right on desktop -->
		<div class="pointer-events-none fixed right-2 bottom-5 z-[60] lg:absolute lg:right-4 lg:bottom-20">
			<KawaiiCat class="w-28 drop-shadow-lg" />
		</div>
	</div>

	<BottomNav />
	<PwaSetup />
</div>
