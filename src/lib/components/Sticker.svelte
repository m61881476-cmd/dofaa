<!-- ستيكر بكسل بيتحرك (px/stickers.ts). بيدخل بنطّة، ومع «حركة أقل» بيبقى ثابت -->
<script lang="ts">
	import { Sticker, STICKER, type Drawn, type StickerId } from '#lib/px/stickers.ts';
	import { asset } from '$app/paths';
	import { loop } from '#lib/px/loop.ts';
	let { id, size = 116 }: { id: StickerId; size?: number } = $props();
	const run = (el: HTMLCanvasElement) => { const s = new Sticker(el); return { destroy: loop(el, (t) => s.draw(id as Drawn, t), 14) }; };
</script>

{#if id === 'cat'}<img src={asset('img/laugh.webp')} alt={STICKER.cat} width={size} height={size} />
{:else}
<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
<canvas use:run style="width:{size}px;height:{size}px" role="img" aria-label={STICKER[id]}></canvas>
{/if}

<style>
	img { border-radius: 18px; border: 3px solid #fff; box-sizing: border-box; image-rendering: pixelated; }
	canvas, img { flex: none; display: block; filter: drop-shadow(0 5px 7px rgba(0, 0, 0, 0.22)); animation: slap 620ms var(--bounce) both; }
	@keyframes slap { from { opacity: 0; transform: scale(1.7) rotate(-16deg); } }
	@media (prefers-reduced-motion: reduce) { canvas, img { animation: none; } }
	:global([data-calm]) canvas, :global([data-calm]) img { animation: none; }
</style>
