<!-- لوحة مشهد الزحليقة (ride.ts). بتقف لوحدها لو الشاشة مستخبية، ومع «حركة أقل» بتبقى صورة ثابتة من أحلى لحظة -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { Ride, PEAK } from '#lib/ride.ts';
	import { app } from '#lib/app.svelte.ts';
	let { from = 1 }: { from?: number } = $props();
	let el: HTMLCanvasElement;
	onMount(() => {
		const ride = new Ride(el), box = el.parentElement!;
		const still = app.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
		let id = 0, t = from, last = 0;
		const fit = () => { ride.size(box.clientWidth, box.clientHeight); ride.draw(still ? PEAK : t); };
		const ro = new ResizeObserver(fit);
		ro.observe(box); fit();
		const tick = (n: number) => { t += Math.min(0.05, (n - (last || n)) / 1000); last = n; ride.draw(t); id = requestAnimationFrame(tick); };
		if (!still) id = requestAnimationFrame(tick);
		return () => { cancelAnimationFrame(id); ro.disconnect(); };
	});
</script>

<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
<canvas bind:this={el} role="img" aria-label="سَنَد ووَنَس لابسين شتوي وبيتزحلقوا على التلج قدام الهرم"></canvas>

<style>
	canvas { display: block; width: 100%; height: 100%; image-rendering: pixelated; }
</style>
