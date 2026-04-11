<script lang="ts">
	import { onMount } from 'svelte';
	import { scheduleNotification, isPermissionGranted } from '$lib/notifications';
	import { fly, fade, scale } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';
	import { createWebHaptics } from 'web-haptics/svelte';
	import { onDestroy } from 'svelte';

	const { trigger, destroy } = createWebHaptics();
	onDestroy(destroy);

	let installPrompt: BeforeInstallPromptEvent | null = $state(null);
	let showInstallBanner = $state(false);
	let dismissed = $state(false);
	let isStandalone = $state(false);

	interface BeforeInstallPromptEvent extends Event {
		prompt(): Promise<void>;
		userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
	}

	onMount(() => {
		if ('serviceWorker' in navigator) {
			navigator.serviceWorker.register('/sw.js');
		}

		// Check if already installed
		isStandalone = window.matchMedia('(display-mode: standalone)').matches
			|| (navigator as any).standalone === true;

		// Only show on mobile/touch devices
		const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

		// Check if previously dismissed this session
		dismissed = sessionStorage.getItem('pwa-dismissed') === '1';

		window.addEventListener('beforeinstallprompt', (e) => {
			e.preventDefault();
			installPrompt = e as BeforeInstallPromptEvent;
			if (!dismissed && !isStandalone && isMobile) {
				setTimeout(() => { showInstallBanner = true; }, 2000);
			}
		});

		if (isPermissionGranted()) {
			scheduleNotification();
		}

	});

	async function handleInstall() {
		trigger('success');
		if (!installPrompt) return;
		await installPrompt.prompt();
		const { outcome } = await installPrompt.userChoice;
		showInstallBanner = false;
		installPrompt = null;
	}

	function dismissBanner() {
		trigger('light');
		showInstallBanner = false;
		sessionStorage.setItem('pwa-dismissed', '1');
	}
</script>

{#if showInstallBanner}
	<!-- Backdrop -->
	<div
		class="fixed inset-0 z-50 bg-black/30"
		transition:fade={{ duration: 200 }}
		onclick={dismissBanner}
		role="presentation"
	></div>

	<!-- Install card -->
	<div
		class="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl"
		in:fly={{ y: 80, duration: 400, easing: quintOut }}
		out:fly={{ y: 80, duration: 200 }}
	>
		<!-- Colorful top accent -->
		<div class="flex h-2">
			<div class="flex-1 bg-pink-400"></div>
			<div class="flex-1 bg-purple-400"></div>
			<div class="flex-1 bg-orange-400"></div>
			<div class="flex-1 bg-amber-400"></div>
			<div class="flex-1 bg-green-400"></div>
		</div>

		<div class="px-5 pt-5 pb-5">
			<!-- Title -->
			<div class="text-center">
				<p class="text-lg font-bold text-amber-900">เพิ่มลงหน้าจอหลัก</p>
				<p class="mt-1 text-xs text-amber-600">เปิดดูสีมงคลได้ทันที ไม่ต้องเข้าเบราว์เซอร์</p>
			</div>

			<!-- Benefits -->
			<div class="mt-4 space-y-2.5">
				<div class="flex items-center gap-3">
					<div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100">
						<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
							<path d="M3 8.5L6.5 12L13 4" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
						</svg>
					</div>
					<p class="text-sm text-amber-800">เปิดเร็วเหมือนแอปจริง</p>
				</div>
				<div class="flex items-center gap-3">
					<div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100">
						<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
							<path d="M2 10l2-2m0 0l2-2M4 8h8" stroke="#2563eb" stroke-width="2" stroke-linecap="round"/>
						</svg>
					</div>
					<p class="text-sm text-amber-800">ใช้งานได้แม้ไม่มีเน็ต</p>
				</div>
				<div class="flex items-center gap-3">
					<div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100">
						<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
							<path d="M8 2v4l2.5 1.5M14 8A6 6 0 112 8a6 6 0 0112 0z" stroke="#d97706" stroke-width="1.5" stroke-linecap="round"/>
						</svg>
					</div>
					<p class="text-sm text-amber-800">แจ้งเตือนสีมงคลทุกเช้า</p>
				</div>
			</div>

			<!-- Buttons -->
			<div class="mt-5 flex gap-3">
				<button
					onclick={dismissBanner}
					class="flex-1 rounded-2xl border border-amber-200 py-3 text-sm font-medium text-amber-700 transition-colors active:bg-amber-50"
				>
					ไว้ก่อน
				</button>
				<button
					onclick={handleInstall}
					class="flex-1 rounded-2xl bg-amber-500 py-3 text-sm font-bold text-white shadow-md transition-all active:scale-[0.97] active:bg-amber-600"
				>
					ติดตั้งเลย
				</button>
			</div>
		</div>
	</div>
{/if}
