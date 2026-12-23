<!-- سَنَد ووَنَس متطقّمين: بيتحركوا في مكانهم على خلفية شفافة -->
<script lang="ts">
	import { at, blink, pen, sanad, wanas, type Fit, type Wear } from '#lib/px/family.ts';
	import { loop } from '#lib/px/loop.ts';
	let { fit = 'day', wear = [], h = 76 }: { fit?: Fit; wear?: Wear[]; h?: number } = $props();
	const w = 56, H = 44;
	function run(el: HTMLCanvasElement) {
		const g = el.getContext('2d')!;
		return { destroy: loop(el, (t) => {
			g.clearRect(0, 0, el.width, H); const r = pen(g), b = (k: number) => Math.round(Math.sin(t * 2.4 + k) * 0.6);
			sanad(at(r, 2, 12 + b(0)), { fit, wear, eyes: blink(t, 0), r: Math.sin(t * 1.2) > 0.6 ? 'up' : 'down' }); wanas(at(r, 29, 12 + b(1)), { fit, wear, eyes: Math.sin(t * 0.8) > 0.6 ? 'happy' : blink(t, 1) });
		}, 12) };
	}
</script>

<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
<canvas use:run width={w} height={H} style="height:{h}px" role="img" aria-label="سَنَد ووَنَس"></canvas>

<style>canvas { display: block; image-rendering: pixelated; }</style>
