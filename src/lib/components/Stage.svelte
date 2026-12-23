<!-- شاشة العرض: المشهد المتحرك (px/stage.ts) وسطر عليه. بتفتح زي التليفزيون -->
<script lang="ts">
	import { Stage, W, H, type SceneId } from '#lib/px/stage.ts';
	import { loop } from '#lib/px/loop.ts';
	import { LINES } from '#lib/scenes.ts';
	let { id, line = true, fine = true, cover = false, onnext }: { /** زرار «غيّر اللبس» */ onnext?: () => void; id: SceneId; line?: boolean; /** نقط أدق للشاشة الكبيرة */ fine?: boolean; cover?: boolean } = $props();
	function run(el: HTMLCanvasElement) {
		const px = (el.parentElement!.clientWidth * Math.min(3, devicePixelRatio || 1)) / W;
		const s = new Stage(el, fine ? Math.max(4, Math.min(8, Math.round(px / 2) * 2)) : 4);
		return { destroy: loop(el, (t) => s.draw(id, t), 14) };
	}
</script>

<div class="scr" class:cover style="aspect-ratio:{W}/{H}">
	{#key id}
		<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
		<canvas use:run role="img" aria-label="سَنَد ووَنَس: {LINES[id]}"></canvas>{/key}
	{#if line}{#key id}<p>{LINES[id]}</p>{/key}{/if}
	{#if onnext}<button onclick={onnext}>👕 غيّر اللبس</button>{/if}
</div>

<style>
	.scr { position: relative; width: 100%; overflow: hidden; background: #0c0b0e; }
	.scr.cover { height: 100%; aspect-ratio: auto !important; }
	canvas { display: block; width: 100%; height: 100%; animation: on 620ms cubic-bezier(0.2, 0.9, 0.2, 1) both; }
	.cover canvas { object-fit: cover; }
	/* خط منوّر في النص بيتفتح */
	@keyframes on { 0% { transform: scale(0.3, 0.008); filter: brightness(6); } 45% { transform: scale(1, 0.012); filter: brightness(5); } 100% { transform: none; filter: none; } }
	p { position: absolute; top: 8px; inset-inline-start: 10px; margin: 0; padding: 3px 10px; border-radius: 99px; font-size: 13px; font-weight: 600; line-height: 1.6; color: #fff; background: rgba(8, 8, 12, 0.62); animation: tx 420ms 620ms ease-out both; }
	button { position: absolute; bottom: 8px; inset-inline-end: 10px; padding: 7px 12px; border-radius: 99px; font-size: 13px; font-weight: 600; line-height: 1.5; color: #fff; background: rgba(8, 8, 12, 0.62); transition: transform 200ms; }
	button::after { content: ''; position: absolute; inset: -8px; }
	button:active { transform: scale(0.94); }
	@keyframes tx { from { opacity: 0; transform: translateY(-6px); } }
	@media (prefers-reduced-motion: reduce) { canvas, p { animation: none; } }
	:global([data-calm]) canvas, :global([data-calm]) p { animation: none; }
</style>
