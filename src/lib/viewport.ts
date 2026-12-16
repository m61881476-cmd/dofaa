/* الكيبورد: بنقيس المساحة الظاهرة (visualViewport) عشان خانة الكتابة تقعد لازقة فوق الكيبورد بالظبط،
   من غير ما الصفحة تتنطط ولا الخانة تترفع زيادة. بيحط --vvh و data-kb على <html>. */
export function trackViewport(): () => void {
	const vv = window.visualViewport;
	const root = document.documentElement;
	if (!vv) return () => {};
	let raf = 0;
	const update = () => {
		cancelAnimationFrame(raf);
		raf = requestAnimationFrame(() => {
			root.style.setProperty('--vvh', `${vv.height}px`);
			root.style.setProperty('--vvt', `${vv.offsetTop}px`);
			const kb = window.innerHeight - vv.height > 120;
			root.toggleAttribute('data-kb', kb);
			/* الآيفون ساعات بيزق الصفحة لفوق لما الكيبورد يفتح: نرجّعها */
			if (window.scrollY !== 0) window.scrollTo(0, 0);
		});
	};
	vv.addEventListener('resize', update);
	vv.addEventListener('scroll', update);
	update();
	return () => {
		vv.removeEventListener('resize', update);
		vv.removeEventListener('scroll', update);
	};
}
