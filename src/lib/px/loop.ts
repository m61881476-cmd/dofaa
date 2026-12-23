/* مشغّل الأنيميشن: بيرسم بعدد لقطات محدد (بكسل آرت أحلى وأخف على 14)، وبيقف لو مش باين على الشاشة.
   مع «حركة أقل» بيرسم صورة واحدة. */
import { app } from '../app.svelte.ts';
export function loop(el: Element, draw: (t: number) => void, fps = 14, still = 1.6): () => void {
	draw(still);
	if (app.calm || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
	let id = 0, last = 0, t = 0, on = true;
	const tick = (n: number) => { id = on ? requestAnimationFrame(tick) : 0; if (n - last < 1000 / fps - 2) return; t += Math.min(0.2, (n - (last || n)) / 1000); last = n; draw(t); };
	const io = new IntersectionObserver((e) => { on = e[0].isIntersecting; if (on && !id) { last = 0; id = requestAnimationFrame(tick); } });
	io.observe(el); id = requestAnimationFrame(tick);
	return () => { on = false; cancelAnimationFrame(id); io.disconnect(); };
}
