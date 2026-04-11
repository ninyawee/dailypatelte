import { getDayInfo } from './engine/rasi';
import { COLOR_HEX } from './engine/colors';

const STORAGE_KEY = 'notification-time';
const DEFAULT_TIME = '07:00';

export function getNotificationTime(): string {
	if (typeof localStorage === 'undefined') return DEFAULT_TIME;
	return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_TIME;
}

export function setNotificationTime(time: string): void {
	localStorage.setItem(STORAGE_KEY, time);
	scheduleNotification();
}

export async function requestPermission(): Promise<boolean> {
	if (!('Notification' in window)) return false;
	if (Notification.permission === 'granted') return true;
	const result = await Notification.requestPermission();
	return result === 'granted';
}

export function isPermissionGranted(): boolean {
	if (!('Notification' in window)) return false;
	return Notification.permission === 'granted';
}

let scheduledTimer: ReturnType<typeof setTimeout> | null = null;

export function scheduleNotification(): void {
	if (scheduledTimer) clearTimeout(scheduledTimer);
	if (!isPermissionGranted()) return;

	const time = getNotificationTime();
	const [hours, minutes] = time.split(':').map(Number);

	const now = new Date();
	const target = new Date(now);
	target.setHours(hours, minutes, 0, 0);

	if (target <= now) {
		target.setDate(target.getDate() + 1);
	}

	const delay = target.getTime() - now.getTime();

	scheduledTimer = setTimeout(() => {
		showNotification();
		scheduleNotification();
	}, delay);
}

function showNotification(): void {
	const info = getDayInfo(new Date());
	const colors = info.mustWear.join(', ');

	if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
		navigator.serviceWorker.ready.then((reg) => {
			reg.showNotification('ใส่สีไหนดี', {
				body: `วันนี้ใส่ ${colors}`,
				icon: '/icon-192.png',
				badge: '/icon-192.png',
				tag: 'daily-color'
			});
		});
	} else {
		new Notification('ใส่สีไหนดี', {
			body: `วันนี้ใส่ ${colors}`,
			icon: '/icon-192.png',
			tag: 'daily-color'
		});
	}
}
