import { describe, it, expect } from 'vitest';
import { getDayInfo, getDayInfoRange, consolidateTripColors, RASI_CYCLE } from './rasi';
import type { DayInfo } from './rasi';

// Helper to create a local date without timezone issues
function d(year: number, month: number, day: number): Date {
	return new Date(year, month - 1, day);
}

describe('RASI_CYCLE', () => {
	it('has exactly 10 rasi names', () => {
		expect(RASI_CYCLE).toHaveLength(10);
	});

	it('follows the correct order', () => {
		expect(RASI_CYCLE).toEqual([
			'ไม้ใหญ่',
			'ไม้เล็ก',
			'ไฟใหญ่',
			'ไฟเล็ก',
			'ดินใหญ่',
			'ดินเล็ก',
			'ทองใหญ่',
			'ทองเล็ก',
			'น้ำใหญ่',
			'น้ำเล็ก'
		]);
	});
});

describe('getDayInfo — anchor date', () => {
	it('Feb 1 2026 is rasi index 2 (ไฟใหญ่)', () => {
		const info = getDayInfo(d(2026, 2, 1));
		expect(info.rasiIndex).toBe(2);
		expect(info.rasi).toBe('ไฟใหญ่');
	});

	it('Feb 1 2026 has correct must_wear, forbidden, optional', () => {
		const info = getDayInfo(d(2026, 2, 1));
		expect(info.mustWear).toEqual(['น้ำตาล', 'เหลืองเข้ม']);
		expect(info.forbidden).toEqual(['ดำ', 'น้ำเงิน', 'เทา']);
		expect(info.optional).toEqual(['แดงเข้ม', 'ม่วงเข้ม']);
	});
});

describe('getDayInfo — known dates from verified data', () => {
	// Picked from feb.json, mar.json, apr.json ground truth
	const testCases: {
		date: Date;
		rasi: string;
		mustWear: string[];
		forbidden: string[];
		optional: string[];
		label: string;
	}[] = [
		{
			label: 'Feb 1 (anchor)',
			date: d(2026, 2, 1),
			rasi: 'ไฟใหญ่',
			mustWear: ['น้ำตาล', 'เหลืองเข้ม'],
			forbidden: ['ดำ', 'น้ำเงิน', 'เทา'],
			optional: ['แดงเข้ม', 'ม่วงเข้ม']
		},
		{
			label: 'Feb 5',
			date: d(2026, 2, 5),
			rasi: 'ทองใหญ่',
			mustWear: ['ดำ', 'น้ำเงิน', 'เทา'],
			forbidden: ['แดงเข้ม', 'ม่วงเข้ม'],
			optional: ['ขาว', 'เงิน', 'ทอง']
		},
		{
			label: 'Feb 9',
			date: d(2026, 2, 9),
			rasi: 'ไม้ใหญ่',
			mustWear: ['แดงเข้ม', 'ม่วงเข้ม'],
			forbidden: ['ขาว', 'เงิน', 'ทอง'],
			optional: ['เขียวเข้ม']
		},
		{
			label: 'Feb 14',
			date: d(2026, 2, 14),
			rasi: 'ดินเล็ก',
			mustWear: ['ขาว'],
			forbidden: ['เขียวอ่อน'],
			optional: ['ครีม', 'เหลืองอ่อน']
		},
		{
			label: 'Feb 22',
			date: d(2026, 2, 22),
			rasi: 'ไฟเล็ก',
			mustWear: ['ครีม', 'เหลืองอ่อน'],
			forbidden: ['ฟ้า', 'น้ำเงินสดใส'],
			optional: ['ชมพู', 'ม่วงอ่อน', 'ส้ม']
		},
		{
			label: 'Feb 28',
			date: d(2026, 2, 28),
			rasi: 'น้ำเล็ก',
			mustWear: ['เขียวอ่อน'],
			forbidden: ['ครีม', 'เหลืองอ่อน'],
			optional: ['ฟ้า', 'น้ำเงินสดใส']
		},
		{
			label: 'Mar 1 (cross-month)',
			date: d(2026, 3, 1),
			rasi: 'ไม้ใหญ่',
			mustWear: ['แดงเข้ม', 'ม่วงเข้ม'],
			forbidden: ['ขาว', 'เงิน', 'ทอง'],
			optional: ['เขียวเข้ม']
		},
		{
			label: 'Mar 15',
			date: d(2026, 3, 15),
			rasi: 'ดินใหญ่',
			mustWear: ['ขาว', 'เงิน', 'ทอง'],
			forbidden: ['เขียวเข้ม'],
			optional: ['น้ำตาล', 'เหลืองเข้ม']
		},
		{
			label: 'Mar 31',
			date: d(2026, 3, 31),
			rasi: 'ไม้ใหญ่',
			mustWear: ['แดงเข้ม', 'ม่วงเข้ม'],
			forbidden: ['ขาว', 'เงิน', 'ทอง'],
			optional: ['เขียวเข้ม']
		},
		{
			label: 'Apr 1 (cross-month)',
			date: d(2026, 4, 1),
			rasi: 'ไม้เล็ก',
			mustWear: ['ชมพู', 'ม่วงอ่อน', 'ส้ม'],
			forbidden: ['ขาว'],
			optional: ['เขียวอ่อน']
		},
		{
			label: 'Apr 11 (example from rules doc)',
			date: d(2026, 4, 11),
			rasi: 'ไม้เล็ก',
			mustWear: ['ชมพู', 'ม่วงอ่อน', 'ส้ม'],
			forbidden: ['ขาว'],
			optional: ['เขียวอ่อน']
		},
		{
			label: 'Apr 30',
			date: d(2026, 4, 30),
			rasi: 'ไม้ใหญ่',
			mustWear: ['แดงเข้ม', 'ม่วงเข้ม'],
			forbidden: ['ขาว', 'เงิน', 'ทอง'],
			optional: ['เขียวเข้ม']
		}
	];

	it.each(testCases)('$label → $rasi', ({ date, rasi, mustWear, forbidden, optional }) => {
		const info = getDayInfo(date);
		expect(info.rasi).toBe(rasi);
		expect(info.mustWear).toEqual(mustWear);
		expect(info.forbidden).toEqual(forbidden);
		expect(info.optional).toEqual(optional);
	});
});

describe('10-day cycle continuity', () => {
	it('cycle wraps correctly across Feb→Mar boundary (does not reset)', () => {
		const feb28 = getDayInfo(d(2026, 2, 28));
		const mar1 = getDayInfo(d(2026, 3, 1));

		// Feb 28 is index (2 + 27) % 10 = 29 % 10 = 9 (น้ำเล็ก)
		expect(feb28.rasiIndex).toBe(9);
		expect(feb28.rasi).toBe('น้ำเล็ก');

		// Mar 1 is index (2 + 28) % 10 = 30 % 10 = 0 (ไม้ใหญ่)
		expect(mar1.rasiIndex).toBe(0);
		expect(mar1.rasi).toBe('ไม้ใหญ่');

		// They should be consecutive in the cycle
		expect((feb28.rasiIndex + 1) % 10).toBe(mar1.rasiIndex);
	});

	it('cycle wraps correctly across Mar→Apr boundary', () => {
		const mar31 = getDayInfo(d(2026, 3, 31));
		const apr1 = getDayInfo(d(2026, 4, 1));

		expect((mar31.rasiIndex + 1) % 10).toBe(apr1.rasiIndex);
	});

	it('10 consecutive days cover all 10 rasi exactly once', () => {
		const start = d(2026, 2, 1);
		const rasiIndices = new Set<number>();
		for (let i = 0; i < 10; i++) {
			const date = new Date(start);
			date.setDate(date.getDate() + i);
			const info = getDayInfo(date);
			rasiIndices.add(info.rasiIndex);
		}
		expect(rasiIndices.size).toBe(10);
	});

	it('day N and day N+10 have the same rasi', () => {
		const day0 = getDayInfo(d(2026, 2, 1));
		const day10 = getDayInfo(d(2026, 2, 11));
		expect(day0.rasi).toBe(day10.rasi);
		expect(day0.rasiIndex).toBe(day10.rasiIndex);
		expect(day0.mustWear).toEqual(day10.mustWear);
	});
});

describe('meta-rules', () => {
	it('forbidden[N] == mustWear[(N+4) % 10] for all rasi', () => {
		for (let n = 0; n < 10; n++) {
			const baseDate = new Date(d(2026, 2, 1));
			// Offset so rasiIndex = n: need (2 + offset) % 10 = n => offset = (n - 2 + 10) % 10
			const offset = (n - 2 + 10) % 10;
			baseDate.setDate(baseDate.getDate() + offset);

			const current = getDayInfo(baseDate);
			expect(current.rasiIndex).toBe(n);

			const targetOffset = (n + 4 - 2 + 10) % 10;
			const targetDate = new Date(d(2026, 2, 1));
			targetDate.setDate(targetDate.getDate() + targetOffset);
			const target = getDayInfo(targetDate);
			expect(target.rasiIndex).toBe((n + 4) % 10);

			expect(current.forbidden).toEqual(target.mustWear);
		}
	});

	it('optional[N] == mustWear[(N-2+10) % 10] for all rasi', () => {
		for (let n = 0; n < 10; n++) {
			const offset = (n - 2 + 10) % 10;
			const baseDate = new Date(d(2026, 2, 1));
			baseDate.setDate(baseDate.getDate() + offset);

			const current = getDayInfo(baseDate);
			expect(current.rasiIndex).toBe(n);

			const targetN = (n - 2 + 10) % 10;
			const targetOffset = (targetN - 2 + 10) % 10;
			const targetDate = new Date(d(2026, 2, 1));
			targetDate.setDate(targetDate.getDate() + targetOffset);
			const target = getDayInfo(targetDate);
			expect(target.rasiIndex).toBe(targetN);

			expect(current.optional).toEqual(target.mustWear);
		}
	});
});

describe('getDayInfoRange', () => {
	it('returns correct number of days (inclusive)', () => {
		const range = getDayInfoRange(d(2026, 2, 1), d(2026, 2, 10));
		expect(range).toHaveLength(10);
	});

	it('single day range returns 1 element', () => {
		const range = getDayInfoRange(d(2026, 2, 1), d(2026, 2, 1));
		expect(range).toHaveLength(1);
		expect(range[0].rasi).toBe('ไฟใหญ่');
	});

	it('each day has correct info matching getDayInfo', () => {
		const start = d(2026, 3, 10);
		const end = d(2026, 3, 15);
		const range = getDayInfoRange(start, end);

		expect(range).toHaveLength(6);
		for (let i = 0; i < range.length; i++) {
			const expected = getDayInfo(new Date(2026, 2, 10 + i));
			expect(range[i].rasi).toBe(expected.rasi);
			expect(range[i].rasiIndex).toBe(expected.rasiIndex);
			expect(range[i].mustWear).toEqual(expected.mustWear);
			expect(range[i].forbidden).toEqual(expected.forbidden);
			expect(range[i].optional).toEqual(expected.optional);
		}
	});

	it('spans month boundary correctly', () => {
		const range = getDayInfoRange(d(2026, 2, 27), d(2026, 3, 2));
		expect(range).toHaveLength(4);

		expect(range[0].rasi).toBe(getDayInfo(d(2026, 2, 27)).rasi);
		expect(range[1].rasi).toBe(getDayInfo(d(2026, 2, 28)).rasi);
		expect(range[2].rasi).toBe(getDayInfo(d(2026, 3, 1)).rasi);
		expect(range[3].rasi).toBe(getDayInfo(d(2026, 3, 2)).rasi);
	});

	it('returns empty array when start > end', () => {
		const range = getDayInfoRange(d(2026, 3, 5), d(2026, 3, 1));
		expect(range).toHaveLength(0);
	});
});

describe('consolidateTripColors', () => {
	it('deduplicates colors and counts occurrences', () => {
		const days = getDayInfoRange(d(2026, 2, 1), d(2026, 2, 3));
		// Feb 1: ไฟใหญ่ → น้ำตาล, เหลืองเข้ม
		// Feb 2: ไฟเล็ก → ครีม, เหลืองอ่อน
		// Feb 3: ดินใหญ่ → ขาว, เงิน, ทอง
		const result = consolidateTripColors(days);

		// All colors should be unique
		const colorNames = result.map((r) => r.color);
		expect(new Set(colorNames).size).toBe(colorNames.length);

		// Total unique must-wear colors across 3 days = 7
		expect(result).toHaveLength(7);

		// Each appears exactly once in 3 days
		for (const entry of result) {
			expect(entry.count).toBe(1);
			expect(entry.days).toHaveLength(1);
		}
	});

	it('sorts by frequency descending', () => {
		// Use 11 days so some colors repeat (cycle = 10)
		const days = getDayInfoRange(d(2026, 2, 1), d(2026, 2, 11));
		const result = consolidateTripColors(days);

		for (let i = 1; i < result.length; i++) {
			expect(result[i - 1].count).toBeGreaterThanOrEqual(result[i].count);
		}
	});

	it('tracks which days each color appears on', () => {
		// Feb 1 and Feb 11 are both ไฟใหญ่, so น้ำตาล appears on both
		const days = getDayInfoRange(d(2026, 2, 1), d(2026, 2, 11));
		const result = consolidateTripColors(days);

		const brownEntry = result.find((r) => r.color === 'น้ำตาล');
		expect(brownEntry).toBeDefined();
		expect(brownEntry!.count).toBe(2);
		expect(brownEntry!.days).toHaveLength(2);
	});

	it('returns empty array for empty input', () => {
		const result = consolidateTripColors([]);
		expect(result).toEqual([]);
	});

	it('handles single day correctly', () => {
		const days = [getDayInfo(d(2026, 2, 1))];
		const result = consolidateTripColors(days);
		expect(result.map((r) => r.color)).toEqual(['น้ำตาล', 'เหลืองเข้ม']);
	});
});

describe('getDayInfo — dates before anchor', () => {
	it('handles dates before Feb 1 2026 correctly', () => {
		// Jan 31 2026 is 1 day before anchor → (2 + (-1)) % 10 = 1 → ไม้เล็ก
		const info = getDayInfo(d(2026, 1, 31));
		expect(info.rasiIndex).toBe(1);
		expect(info.rasi).toBe('ไม้เล็ก');
	});

	it('handles Jan 30 2026 (2 days before anchor)', () => {
		const info = getDayInfo(d(2026, 1, 30));
		expect(info.rasiIndex).toBe(0);
		expect(info.rasi).toBe('ไม้ใหญ่');
	});
});
