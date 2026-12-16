<!-- شيت من تحت زي الآيفون: بيطلع بـ spring، وبيتقفل بالسحب لتحت أو بالدوس برا -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	let { open = $bindable(false), title = '', children }: { open?: boolean; title?: string; children: Snippet } = $props();
	let dy = $state(0);
	let drag = $state(false);
	let startY = 0;
	const down = (e: PointerEvent) => { drag = true; startY = e.clientY; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); };
	const move = (e: PointerEvent) => { if (drag) dy = Math.max(0, e.clientY - startY); };
	const up = () => { if (!drag) return; drag = false; if (dy > 90) open = false; dy = 0; };
</script>

{#if open}
	<div class="scrim" onclick={() => (open = false)} role="presentation"></div>
	<div class="sheet" role="dialog" aria-label={title} style="transform:translateY({dy}px);transition:{drag ? 'none' : ''}">
		<div class="grab" onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={up} role="presentation"><i></i>{#if title}<b>{title}</b>{/if}</div>
		{@render children()}
	</div>
{/if}

<style>
	.scrim { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.32); z-index: 40; animation: fade 300ms both; }
	@keyframes fade { from { opacity: 0; } }
	.sheet { position: fixed; inset: auto 0 0; z-index: 41; max-height: 85%; overflow: auto; padding: 0 16px calc(var(--safe-b) + 16px); border-radius: 22px 22px 0 0; background: var(--bg); box-shadow: 0 -10px 40px -10px rgba(0, 0, 0, 0.3); animation: up var(--spring-d) var(--spring) both; transition: transform 450ms var(--spring); }
	@keyframes up { from { transform: translateY(100%); } }
	.grab { display: grid; justify-items: center; gap: 8px; padding: 8px 0 12px; touch-action: none; }
	.grab i { width: 38px; height: 5px; border-radius: 3px; background: var(--fg3); }
	.grab b { font-size: 17px; }
</style>
