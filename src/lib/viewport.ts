/* الكيبورد: بنقيس المساحة الظاهرة (visualViewport) عشان خانة الكتابة تقعد لازقة فوق الكيبورد بالظبط،
   من غير ما الصفحة تتنطط ولا الخانة تترفع زيادة. بيحط --vvh و data-kb على <html>.
   على أندرويد (interactive-widget=resizes-content) الصفحة نفسها بتصغر مع الكيبورد، فبنقارن بأطول مقاس شفناه
   ومعاه إن فيه خانة كتابة عليها التركيز. وكمان data-lite للموبايلات الضعيفة (من غير ضباب تقيل). */
const typing = (el: Element | null) =>
	!!el && ((el as HTMLElement).isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(checkbox|radio|range|button|submit|file|color)$/i.test((el as HTMLInputElement).type)));

export function trackViewport(): () => void {
	const vv = window.visualViewport;
	const root = document.documentElement;
	try {
		const n = navigator as Navigator & { deviceMemory?: number };
		if ((n.deviceMemory && n.deviceMemory <= 3) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4)) root.dataset.lite = '1';
	} catch { /* */ }
	if (!vv) return () => {};
	let raf = 0;
	let tall = Math.max(window.innerHeight, vv.height);
	let wide = window.innerWidth;
	const update = () => {
		cancelAnimationFrame(raf);
		raf = requestAnimationFrame(() => {
			if (window.innerWidth !== wide) { wide = window.innerWidth; tall = vv.height; }
			const focused = typing(document.activeElement);
			if (!focused) tall = Math.max(tall, vv.height, window.innerHeight);
			const kb = focused && (tall - vv.height > 120 || window.innerHeight - vv.height > 120);
			root.style.setProperty('--vvh', `${Math.round(vv.height)}px`);
			root.style.setProperty('--vvt', `${Math.round(vv.offsetTop)}px`);
			root.toggleAttribute('data-kb', kb);
			/* الآيفون ساعات بيزق الصفحة لفوق لما الكيبورد يفتح: نرجّعها */
			if (window.scrollY !== 0) window.scrollTo(0, 0);
		});
	};
	const later = () => setTimeout(update, 60);
	vv.addEventListener('resize', update);
	vv.addEventListener('scroll', update);
	document.addEventListener('focusin', later);
	document.addEventListener('focusout', later);
	update();
	return () => {
		vv.removeEventListener('resize', update);
		vv.removeEventListener('scroll', update);
		document.removeEventListener('focusin', later);
		document.removeEventListener('focusout', later);
	};
}
