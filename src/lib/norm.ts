/** توحيد الكلام عشان المطابقة: من غير تشكيل، أ/إ/آ = ا، ى = ي، ة = ه */
export function norm(s: string): string {
	return String(s ?? '')
		.toLowerCase()
		.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
		.replace(/[\u064B-\u0670\u0640]/g, '')
		.replace(/[أإآٱ]/g, 'ا')
		.replace(/ى/g, 'ي')
		.replace(/ة/g, 'ه')
		.replace(/[؟?!.,،]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}
