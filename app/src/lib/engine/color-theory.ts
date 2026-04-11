/**
 * Color theory, outfit science, and cultural meaning for each Thai color.
 * Based on color wheel harmony rules from looks.science.blog
 */
export type ColorHarmony = 'complementary' | 'analogous' | 'monochromatic' | 'triadic' | 'neutral';

export interface ColorTheory {
	name: string;
	meaning: string;
	element: string;
	psychology: string;
	temperature: 'warm' | 'cool' | 'neutral';
	pairsWith: string[];
	harmony: ColorHarmony;
	stylingTip: string;
}

export const COLOR_THEORY: Record<string, ColorTheory> = {
	แดงเข้ม: {
		name: 'แดงเข้ม',
		meaning: 'พลังอำนาจ ความกล้าหาญ',
		element: 'ไม้',
		psychology: 'เพิ่มพลังงาน ความมั่นใจ กระตุ้นความกระตือรือร้น',
		temperature: 'warm',
		pairsWith: ['ดำ', 'ขาว', 'เทา', 'น้ำเงิน'],
		harmony: 'complementary',
		stylingTip: 'ใช้เป็นสีเด่น 30% จับคู่กับสีกลาง เช่น ดำหรือเทา ตามกฎ 60-30-10'
	},
	ม่วงเข้ม: {
		name: 'ม่วงเข้ม',
		meaning: 'ความสูงส่ง สติปัญญา',
		element: 'ไม้',
		psychology: 'เสริมความคิดสร้างสรรค์ ความลึกซึ้ง สง่างาม',
		temperature: 'cool',
		pairsWith: ['ขาว', 'เงิน', 'ครีม', 'เทา'],
		harmony: 'analogous',
		stylingTip: 'สีม่วงเข้มดูหรูเมื่อจับคู่กับสีกลาง ใส่เป็นชิ้นเดียวแล้วเสริมด้วยเครื่องประดับเงิน'
	},
	ชมพู: {
		name: 'ชมพู',
		meaning: 'ความรัก ความอ่อนโยน',
		element: 'ไม้เล็ก',
		psychology: 'สร้างความรู้สึกอบอุ่น เป็นมิตร น่ารัก',
		temperature: 'warm',
		pairsWith: ['ขาว', 'เทา', 'น้ำเงิน', 'ครีม'],
		harmony: 'complementary',
		stylingTip: 'ชมพู+เทา = Analogous ที่ดูนุ่มนวล ชมพู+น้ำเงิน = Complementary ที่โดดเด่น'
	},
	ม่วงอ่อน: {
		name: 'ม่วงอ่อน',
		meaning: 'จินตนาการ ความสงบ',
		element: 'ไม้เล็ก',
		psychology: 'ผ่อนคลายจิตใจ เสริมความฝัน เปิดมุมมองใหม่',
		temperature: 'cool',
		pairsWith: ['ขาว', 'ชมพู', 'ฟ้า', 'ครีม'],
		harmony: 'analogous',
		stylingTip: 'ม่วงอ่อน+ชมพู+ฟ้า = Triadic พาสเทลที่ลงตัว ใช้สีใดสีหนึ่งเป็นสีหลัก 60%'
	},
	ส้ม: {
		name: 'ส้ม',
		meaning: 'ความสุข ความสนุกสนาน',
		element: 'ไม้เล็ก',
		psychology: 'กระตุ้นความร่าเริง สร้างแรงบันดาลใจ เข้าสังคมง่าย',
		temperature: 'warm',
		pairsWith: ['น้ำเงิน', 'ขาว', 'ดำ', 'ครีม'],
		harmony: 'complementary',
		stylingTip: 'ส้ม+น้ำเงิน = Complementary คลาสสิก ใช้ส้มเป็นจุดเด่นบนพื้นน้ำเงิน'
	},
	น้ำตาล: {
		name: 'น้ำตาล',
		meaning: 'ความมั่นคง ธรรมชาติ',
		element: 'ไฟ',
		psychology: 'ให้ความรู้สึกอบอุ่น ปลอดภัย เชื่อถือได้',
		temperature: 'warm',
		pairsWith: ['ครีม', 'ขาว', 'เขียวเข้ม', 'ส้ม'],
		harmony: 'analogous',
		stylingTip: 'น้ำตาล = สีกลางโทนอุ่น ใช้เป็นฐาน 60% แล้วเติมสีธรรมชาติเช่นเขียวหรือครีม'
	},
	เหลืองเข้ม: {
		name: 'เหลืองเข้ม',
		meaning: 'ความร่ำรวย โชคลาภ',
		element: 'ไฟ',
		psychology: 'ดึงดูดโชคลาภ เสริมสติปัญญา ความฉลาด',
		temperature: 'warm',
		pairsWith: ['น้ำเงิน', 'ดำ', 'ขาว', 'น้ำตาล'],
		harmony: 'complementary',
		stylingTip: 'เหลืองเข้ม+น้ำเงิน = Complementary ที่ทรงพลัง ใช้เหลืองเป็น accent 10%'
	},
	ครีม: {
		name: 'ครีม',
		meaning: 'ความสุภาพ ความนุ่มนวล',
		element: 'ไฟเล็ก',
		psychology: 'สร้างบรรยากาศสบาย ไม่กดดัน เรียบง่าย',
		temperature: 'neutral',
		pairsWith: ['น้ำตาล', 'ชมพู', 'ม่วงอ่อน', 'เขียวอ่อน'],
		harmony: 'neutral',
		stylingTip: 'ครีม = สีกลางที่อุ่นกว่าขาว จับคู่ได้กับทุกสี เหมาะเป็น base ในลุค Monochromatic'
	},
	เหลืองอ่อน: {
		name: 'เหลืองอ่อน',
		meaning: 'ความสดใส ความหวัง',
		element: 'ไฟเล็ก',
		psychology: 'เพิ่มความสดชื่น มองโลกในแง่ดี เปิดรับสิ่งใหม่',
		temperature: 'warm',
		pairsWith: ['ขาว', 'เทา', 'ฟ้า', 'ครีม'],
		harmony: 'analogous',
		stylingTip: 'เหลืองอ่อน+ฟ้า = สดใสแบบ Complementary อ่อน เหมาะกับลุคสบายวันหยุด'
	},
	ขาว: {
		name: 'ขาว',
		meaning: 'ความบริสุทธิ์ ความสะอาด',
		element: 'ดิน',
		psychology: 'สร้างความชัดเจน ความสงบ เริ่มต้นใหม่',
		temperature: 'neutral',
		pairsWith: ['ทุกสี'],
		harmony: 'neutral',
		stylingTip: 'ขาว = สีกลางสากล จับคู่ได้ทุกสี ใส่ขาวล้วน = Monochromatic ที่ดูสะอาดตา'
	},
	เงิน: {
		name: 'เงิน',
		meaning: 'ความทันสมัย ความเงียบสงบ',
		element: 'ดิน',
		psychology: 'เพิ่มความหรูหรา ความลึกลับ ดูมีระดับ',
		temperature: 'cool',
		pairsWith: ['ดำ', 'ขาว', 'น้ำเงิน', 'ม่วงเข้ม'],
		harmony: 'monochromatic',
		stylingTip: 'เงิน+ดำ = Monochromatic เท่ๆ ใช้เงินเป็นเครื่องประดับหรือรองเท้า'
	},
	ทอง: {
		name: 'ทอง',
		meaning: 'ความมั่งคั่ง ความสำเร็จ',
		element: 'ดิน',
		psychology: 'ดึงดูดความสำเร็จ ความภาคภูมิใจ เสน่ห์',
		temperature: 'warm',
		pairsWith: ['ดำ', 'ขาว', 'น้ำเงิน', 'แดงเข้ม'],
		harmony: 'complementary',
		stylingTip: 'ทอง+ดำ = ดูหรูทันที ใช้ทองเป็น accent 10% เช่น เข็มขัด เครื่องประดับ กระเป๋า'
	},
	ดำ: {
		name: 'ดำ',
		meaning: 'พลังลึกลับ ความเข้มแข็ง',
		element: 'ทอง',
		psychology: 'สร้างความน่าเกรงขาม ดูมีอำนาจ ลึกซึ้ง',
		temperature: 'neutral',
		pairsWith: ['ทุกสี'],
		harmony: 'neutral',
		stylingTip: 'ดำ = anchor สีกลางที่ดีที่สุด ใช้เป็น 60% แล้วเพิ่มสีสันจัดๆ เป็น accent'
	},
	น้ำเงิน: {
		name: 'น้ำเงิน',
		meaning: 'ความจงรักภักดี ความสงบ',
		element: 'ทอง',
		psychology: 'สร้างความไว้วางใจ ความมั่นคงทางอารมณ์',
		temperature: 'cool',
		pairsWith: ['ขาว', 'ส้ม', 'ครีม', 'เทา'],
		harmony: 'complementary',
		stylingTip: 'น้ำเงิน+ส้ม = Complementary คลาสสิก น้ำเงิน+ขาว = ทะเลที่ดูสะอาด'
	},
	เทา: {
		name: 'เทา',
		meaning: 'ความเป็นกลาง สมดุล',
		element: 'ทอง',
		psychology: 'ลดความขัดแย้ง ความสุขุม ดูเป็นผู้ใหญ่',
		temperature: 'neutral',
		pairsWith: ['ชมพู', 'ฟ้า', 'เหลืองอ่อน', 'ขาว'],
		harmony: 'neutral',
		stylingTip: 'เทา = สี anchor ที่นุ่มกว่าดำ จับคู่สีพาสเทลได้ลงตัว เหมาะกับลุคทำงาน'
	},
	ฟ้า: {
		name: 'ฟ้า',
		meaning: 'อิสรภาพ ความกว้างใหญ่',
		element: 'ทองเล็ก',
		psychology: 'เปิดความคิด สร้างแรงบันดาลใจ ความสงบ',
		temperature: 'cool',
		pairsWith: ['ขาว', 'ส้ม', 'ครีม', 'ชมพู'],
		harmony: 'complementary',
		stylingTip: 'ฟ้า+ส้ม = Complementary สดใส ฟ้า+ขาว = สะอาดเรียบร้อย เหมาะทุกโอกาส'
	},
	น้ำเงินสดใส: {
		name: 'น้ำเงินสดใส',
		meaning: 'ความมีชีวิตชีวา พลังสร้างสรรค์',
		element: 'ทองเล็ก',
		psychology: 'กระตุ้นความคิด การสื่อสาร ความทันสมัย',
		temperature: 'cool',
		pairsWith: ['ขาว', 'ส้ม', 'เหลืองเข้ม', 'เทา'],
		harmony: 'complementary',
		stylingTip: 'น้ำเงินสดใส = statement piece ใช้เป็นชิ้นหลัก จับคู่สีกลางรอบข้าง'
	},
	เขียวเข้ม: {
		name: 'เขียวเข้ม',
		meaning: 'การเติบโต ความอุดมสมบูรณ์',
		element: 'น้ำ',
		psychology: 'เสริมสุขภาพ ความสมดุล การฟื้นตัว',
		temperature: 'cool',
		pairsWith: ['น้ำตาล', 'ครีม', 'ขาว', 'ทอง'],
		harmony: 'analogous',
		stylingTip: 'เขียวเข้ม+น้ำตาล = earth tone ที่ลงตัว เขียวเข้ม+ทอง = หรูแบบธรรมชาติ'
	},
	เขียวอ่อน: {
		name: 'เขียวอ่อน',
		meaning: 'ความสดชื่น ธรรมชาติ',
		element: 'น้ำเล็ก',
		psychology: 'ผ่อนคลาย สดใส เริ่มต้นใหม่ หายใจสะดวก',
		temperature: 'cool',
		pairsWith: ['ขาว', 'ครีม', 'ชมพู', 'ม่วงอ่อน'],
		harmony: 'analogous',
		stylingTip: 'เขียวอ่อน+ชมพู = Complementary หวาน เขียวอ่อน+ครีม = พาสเทลนุ่มนวล'
	}
};

/**
 * 60-30-10 rule explanation for outfit proportions.
 */
export const PROPORTION_RULE = {
	dominant: { percent: 60, label: 'สีหลัก', description: 'เสื้อหรือกระโปรง/กางเกง — สีที่เห็นมากที่สุด' },
	secondary: { percent: 30, label: 'สีรอง', description: 'ชิ้นที่สอง เช่น เสื้อคลุม ผ้าพันคอ' },
	accent: { percent: 10, label: 'สีเน้น', description: 'เครื่องประดับ รองเท้า กระเป๋า' }
};

/**
 * Get harmony label in Thai.
 */
export function getHarmonyLabel(h: ColorHarmony): string {
	const labels: Record<ColorHarmony, string> = {
		complementary: 'สีตรงข้าม (Complementary)',
		analogous: 'สีข้างเคียง (Analogous)',
		monochromatic: 'สีเดียว (Monochromatic)',
		triadic: 'สามสี (Triadic)',
		neutral: 'สีกลาง (Neutral)'
	};
	return labels[h];
}
