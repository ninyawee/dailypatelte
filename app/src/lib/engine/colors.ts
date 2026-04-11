/**
 * Thai color name → hex mapping for UI swatches.
 */
export const COLOR_HEX: Record<string, string> = {
	แดงเข้ม: '#991b1b',
	ม่วงเข้ม: '#581c87',
	ชมพู: '#f472b6',
	ม่วงอ่อน: '#c084fc',
	ส้ม: '#f97316',
	น้ำตาล: '#92400e',
	เหลืองเข้ม: '#ca8a04',
	ครีม: '#fef3c7',
	เหลืองอ่อน: '#fef08a',
	ขาว: '#ffffff',
	เงิน: '#d1d5db',
	ทอง: '#f59e0b',
	ดำ: '#171717',
	น้ำเงิน: '#1e3a8a',
	เทา: '#6b7280',
	ฟ้า: '#38bdf8',
	น้ำเงินสดใส: '#3b82f6',
	เขียวเข้ม: '#166534',
	เขียวอ่อน: '#86efac'
};

/**
 * Returns true if a color hex is "light" (needs dark text on top).
 */
export function isLightColor(hex: string): boolean {
	const r = parseInt(hex.slice(1, 3), 16);
	const g = parseInt(hex.slice(3, 5), 16);
	const b = parseInt(hex.slice(5, 7), 16);
	const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
	return luminance > 0.6;
}
