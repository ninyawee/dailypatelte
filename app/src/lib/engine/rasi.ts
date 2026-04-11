import rules from './rules.json';

export const RASI_CYCLE = rules.rasi_cycle;

export type RasiName = (typeof RASI_CYCLE)[number];

export interface ColorRecommendation {
	name: string;
	hex: string;
}

export interface DayInfo {
	date: Date;
	rasi: RasiName;
	rasiIndex: number;
	mustWear: string[];
	forbidden: string[];
	optional: string[];
}

/** Anchor: 2026-02-01 = rasi index 2 (ไฟใหญ่) */
const ANCHOR_DATE = new Date(2026, 1, 1); // Month is 0-indexed
const ANCHOR_INDEX = 2;

function daysBetween(a: Date, b: Date): number {
	const msPerDay = 86_400_000;
	const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
	const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
	return Math.round((utcB - utcA) / msPerDay);
}

/**
 * Get the zodiac info and color recommendations for any date.
 */
export function getDayInfo(date: Date): DayInfo {
	const daysDiff = daysBetween(ANCHOR_DATE, date);
	const rasiIndex = ((ANCHOR_INDEX + daysDiff) % 10 + 10) % 10;
	const rasi = RASI_CYCLE[rasiIndex] as RasiName;
	const rule = rules.rasi_rules[rasi as keyof typeof rules.rasi_rules];

	return {
		date,
		rasi,
		rasiIndex,
		mustWear: rule.must_wear,
		forbidden: rule.forbidden,
		optional: rule.optional
	};
}

/**
 * Get day info for a range of dates (inclusive).
 */
export function getDayInfoRange(start: Date, end: Date): DayInfo[] {
	const days: DayInfo[] = [];
	const current = new Date(start);
	while (current <= end) {
		days.push(getDayInfo(new Date(current)));
		current.setDate(current.getDate() + 1);
	}
	return days;
}

/**
 * Consolidate colors across multiple days for trip packing.
 * Returns unique must-wear colors with the days they appear on.
 */
export function consolidateTripColors(
	days: DayInfo[]
): { color: string; days: Date[]; count: number }[] {
	const colorMap = new Map<string, Date[]>();
	for (const day of days) {
		for (const color of day.mustWear) {
			const existing = colorMap.get(color) ?? [];
			colorMap.set(color, [...existing, day.date]);
		}
	}

	return Array.from(colorMap.entries())
		.map(([color, dates]) => ({ color, days: dates, count: dates.length }))
		.sort((a, b) => b.count - a.count);
}
