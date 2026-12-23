<!-- اسحب لتحت: سَنَد ووَنَس بينزلوا يعملوا راجل تلج لحد ما الجديد يوصل. باللمس بس، ومن أول الصفحة. -->
<script lang="ts">
	import { at, pen } from '#lib/px/family.ts';
	import { snow, SW, SH, BUILT } from '#lib/px/snow.ts';
	import { loop } from '#lib/px/loop.ts';
	import { app } from '#lib/app.svelte.ts';
	let { area, onrefresh }: { area?: HTMLElement; onrefresh: () => Promise<void> } = $props();
	const HOLD = 164, GO = 92, PAD = 66, CW = SW + PAD * 2; /* PAD: عرض يكفي أي موبايل */
	let h = $state(0), drag = $state(false), mode = $state<'fall' | 'build' | 'joy'>('fall');
	let busy = false;
	const calm = () => app.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
	const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

	async function go() {
		busy = true; h = HOLD; mode = 'build';
		await Promise.all([onrefresh().catch(() => {}), wait(calm() ? 700 : (BUILT + 0.35) * 1000)]);
		if (!calm()) { mode = 'joy'; await wait(850); }
		h = 0; await wait(380); mode = 'fall'; busy = false;
	}
	$effect(() => {
		const el = area; if (!el) return;
		let x0 = 0, y0 = 0, on = false, can = false;
		const top = (n: Element | null) => { for (; n && n !== el; n = n.parentElement) if (n.scrollTop > 0) return false; return true; };
		const start = (e: TouchEvent) => {
			const n = e.target as Element;
			on = false; can = !busy && e.touches.length === 1 && !app.viewing && !n.closest('[role=dialog], textarea, input') && top(n);
			x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
		};
		const move = (e: TouchEvent) => {
			if (!can) return;
			const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
			if (!on) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; if (dy < Math.abs(dx) * 1.2 || !top(e.target as Element)) { can = false; return; } on = drag = true; y0 += 8; }
			if (e.cancelable) e.preventDefault();
			/* كل ما تشد أكتر بيتقل */
			const was = h; h = Math.max(0, Math.min(HOLD + 30, 210 * (1 - Math.exp(-Math.max(0, dy - 8) / 170))));
			if (was < GO && h >= GO) navigator.vibrate?.(8);
		};
		const end = (e: TouchEvent) => { if (!on) return; on = can = drag = false; if (e.type === 'touchend' && h >= GO) go(); else h = 0; };
		el.addEventListener('touchstart', start, { passive: true }); el.addEventListener('touchmove', move, { passive: false }); el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
		return () => { el.removeEventListener('touchstart', start); el.removeEventListener('touchmove', move); el.removeEventListener('touchend', end); el.removeEventListener('touchcancel', end); };
	});
	function run(el: HTMLCanvasElement) {
		const g = el.getContext('2d')!, r = pen(g); let was = '', t0 = 0;
		return { destroy: loop(el, (t) => { if (was !== mode) { was = mode; t0 = t; } g.clearRect(0, 0, CW, SH); snow(at(r, PAD, 0), calm() ? 9 : t - t0, calm() ? 'build' : mode, PAD); }, 20) };
	}
</script>

<div class="pull" class:drag style="height:{h}px" role="status" aria-label={mode === 'build' ? 'بنشوف الجديد' : undefined}>
	{#if h > 0 || mode !== 'fall'}<canvas use:run width={CW} height={SH} aria-hidden="true"></canvas>{/if}
</div>

<style>
	.pull { position: relative; flex: none; overflow: hidden; border-radius: 0 0 26px 26px; background: linear-gradient(#223056, #3d5486); transition: height 380ms cubic-bezier(0.2, 0.9, 0.25, 1); }
	.pull.drag { transition: none; }
	canvas { position: absolute; bottom: 0; left: 50%; width: 555px; max-width: none; margin-left: -277.5px; image-rendering: pixelated; }
	@media (prefers-reduced-motion: reduce) { .pull { transition: none; } }
</style>
