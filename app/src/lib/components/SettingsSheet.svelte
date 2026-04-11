<script lang="ts">
	import * as Sheet from '$lib/components/ui/sheet';
	import { onMount } from 'svelte';
	import {
		requestPermission,
		isPermissionGranted,
		getNotificationTime,
		setNotificationTime,
		scheduleNotification
	} from '$lib/notifications';
	import { createWebHaptics } from 'web-haptics/svelte';
	import { onDestroy } from 'svelte';

	const { trigger, destroy } = createWebHaptics();
	onDestroy(destroy);

	type Props = {
		open: boolean;
		onOpenChange: (open: boolean) => void;
	};

	let { open, onOpenChange }: Props = $props();

	let notifEnabled = $state(false);
	let notifTime = $state('07:00');
	let permissionStatus = $state<string>('default');
	let isInstalled = $state(false);
	let isIOS = $state(false);

	onMount(() => {
		notifEnabled = isPermissionGranted();
		notifTime = getNotificationTime();
		if ('Notification' in window) {
			permissionStatus = Notification.permission;
		}
		isInstalled = window.matchMedia('(display-mode: standalone)').matches
			|| (navigator as any).standalone === true;
		isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
	});

	async function toggleNotification() {
		trigger('light');
		if (!notifEnabled) {
			const granted = await requestPermission();
			notifEnabled = granted;
			if ('Notification' in window) {
				permissionStatus = Notification.permission;
			}
			if (granted) {
				scheduleNotification();
			}
		} else {
			notifEnabled = false;
		}
	}

	function handleTimeChange(e: Event) {
		const target = e.target as HTMLInputElement;
		notifTime = target.value;
		setNotificationTime(notifTime);
		trigger('light');
	}
</script>

<Sheet.Root {open} {onOpenChange}>
	<Sheet.Content side="bottom" class="max-h-[70dvh] rounded-t-3xl border-t-0" showCloseButton={false}>
		<!-- Drag handle -->
		<div class="flex justify-center pt-1 pb-2">
			<div class="h-1.5 w-12 rounded-full bg-gray-300"></div>
		</div>

		<Sheet.Header class="px-6 pb-2">
			<Sheet.Title class="text-lg font-bold text-amber-900">ตั้งค่า</Sheet.Title>
			<Sheet.Description class="text-xs text-amber-600">การแจ้งเตือนและอื่นๆ</Sheet.Description>
		</Sheet.Header>

		<div class="space-y-4 px-6 pb-10">
			<!-- Notification toggle -->
			<div class="flex items-center justify-between rounded-2xl bg-amber-50 p-4">
				<div>
					<p class="text-sm font-semibold text-amber-900">แจ้งเตือนสีประจำวัน</p>
					<p class="mt-0.5 text-xs text-amber-600">
						{#if permissionStatus === 'denied'}
							ถูกบล็อก — เปิดในตั้งค่าเบราว์เซอร์
						{:else if notifEnabled}
							เปิดอยู่
						{:else}
							ปิดอยู่
						{/if}
					</p>
				</div>
				<button
					onclick={toggleNotification}
					disabled={permissionStatus === 'denied'}
					class="relative h-7 w-12 rounded-full transition-colors duration-200 {notifEnabled ? 'bg-green-400' : 'bg-gray-300'} disabled:opacity-50"
				>
					<span
						class="absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 {notifEnabled ? 'translate-x-5' : ''}"
					></span>
				</button>
			</div>

			<!-- Time picker -->
			{#if notifEnabled}
				<div class="flex items-center justify-between rounded-2xl bg-amber-50 p-4">
					<div>
						<p class="text-sm font-semibold text-amber-900">เวลาแจ้งเตือน</p>
						<p class="mt-0.5 text-xs text-amber-600">แจ้งสีมงคลทุกเช้า</p>
					</div>
					<input
						type="time"
						value={notifTime}
						onchange={handleTimeChange}
						class="rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-sm text-amber-900 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-200"
					/>
				</div>
			{/if}

			<!-- Install to home screen -->
			{#if !isInstalled}
				<div class="rounded-2xl bg-amber-50 p-4">
					<p class="text-sm font-semibold text-amber-900">เพิ่มลงหน้าจอหลัก</p>
					<p class="mt-0.5 text-xs text-amber-600">เปิดได้ทันทีแม้ไม่มีเน็ต</p>
					<p class="mt-2 text-xs leading-relaxed text-amber-700">
						{#if isIOS}
							แตะ <span class="inline-block rounded bg-amber-200 px-1.5 py-0.5 font-mono text-xs">
								<svg class="inline h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12v6a2 2 0 002 2h12a2 2 0 002-2v-6M12 3v12M8 7l4-4 4 4"/></svg>
							</span> แล้วเลือก "เพิ่มไปยังหน้าจอโฮม"
						{:else}
							แตะเมนู <span class="inline-block rounded bg-amber-200 px-1.5 py-0.5 font-mono text-xs">⋮</span> แล้วเลือก "ติดตั้งแอป" หรือ "เพิ่มไปยังหน้าจอหลัก"
						{/if}
					</p>
				</div>
			{/if}

			<!-- Credits -->
			<a
				href="https://www.lemon8-app.com/@pink_jidapa"
				target="_blank"
				rel="noopener noreferrer"
				class="flex items-center justify-between rounded-2xl bg-gray-50 p-4 transition-colors active:bg-gray-100"
			>
				<div>
					<p class="text-xs font-semibold text-gray-700">ใส่สีไหนดี</p>
					<p class="mt-1 text-xs text-gray-500">
						ข้อมูลสีจาก <span class="font-medium text-amber-700 underline underline-offset-2">@pink_jidapa (Lemon8)</span>
					</p>
				</div>
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none" class="shrink-0 text-gray-400">
					<path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
				</svg>
			</a>
		</div>
	</Sheet.Content>
</Sheet.Root>
