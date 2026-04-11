import { describe, it, expect } from 'vitest';
import { COLOR_HEX, isLightColor } from './colors';

describe('COLOR_HEX', () => {
	const EXPECTED_COLORS = [
		'แดงเข้ม',
		'ม่วงเข้ม',
		'ชมพู',
		'ม่วงอ่อน',
		'ส้ม',
		'น้ำตาล',
		'เหลืองเข้ม',
		'ครีม',
		'เหลืองอ่อน',
		'ขาว',
		'เงิน',
		'ทอง',
		'ดำ',
		'น้ำเงิน',
		'เทา',
		'ฟ้า',
		'น้ำเงินสดใส',
		'เขียวเข้ม',
		'เขียวอ่อน'
	];

	it('has exactly 19 Thai color names', () => {
		expect(Object.keys(COLOR_HEX)).toHaveLength(19);
	});

	it.each(EXPECTED_COLORS)('has entry for %s', (colorName) => {
		expect(COLOR_HEX[colorName]).toBeDefined();
	});

	it('all hex values are valid 7-char hex strings', () => {
		for (const [name, hex] of Object.entries(COLOR_HEX)) {
			expect(hex, `${name} should be valid hex`).toMatch(/^#[0-9a-fA-F]{6}$/);
		}
	});
});

describe('isLightColor', () => {
	it.each([
		['#ffffff', true, 'white'],
		['#fef3c7', true, 'cream'],
		['#fef08a', true, 'light yellow'],
		['#d1d5db', true, 'silver'],
		['#86efac', true, 'light green'],
		['#171717', false, 'black'],
		['#1e3a8a', false, 'dark blue'],
		['#991b1b', false, 'dark red'],
		['#581c87', false, 'dark purple'],
		['#166534', false, 'dark green']
	])('isLightColor(%s) returns %s (%s)', (hex, expected) => {
		expect(isLightColor(hex)).toBe(expected);
	});

	it('light colors from COLOR_HEX are classified as light', () => {
		const lightNames = ['ขาว', 'ครีม', 'เหลืองอ่อน', 'เงิน', 'เขียวอ่อน'];
		for (const name of lightNames) {
			expect(isLightColor(COLOR_HEX[name]), `${name} should be light`).toBe(true);
		}
	});

	it('dark colors from COLOR_HEX are classified as dark', () => {
		const darkNames = ['ดำ', 'น้ำเงิน', 'แดงเข้ม', 'ม่วงเข้ม', 'เขียวเข้ม'];
		for (const name of darkNames) {
			expect(isLightColor(COLOR_HEX[name]), `${name} should be dark`).toBe(false);
		}
	});
});
