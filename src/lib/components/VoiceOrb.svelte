<!-- وضع الصوت: دايرة برتقالي فيها موجة بيضا بتتحرك مع الكلام، وخطوط رفيعة يمين وشمال.
     ساكتة = نقطة. بتسمعك = الموجة بتتحرك مع صوتك. سَنَد/وَنَس بيتكلم = الموجة بتتحرك مع الكلام. -->
<script lang="ts">
	import { voice } from '#lib/voice.svelte.ts';
	import { app } from '#lib/app.svelte.ts';
	import { onMount } from 'svelte';

	let { onend }: { onend: () => void } = $props();
	const N = 5;
	let h = $state<number[]>(Array(N).fill(4));
	let raf = 0;
	onMount(() => {
		let amp = 0, t = 0;
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const tick = () => {
			t += 1;
			const live = voice.phase === 'speak' ? 0.55 + voice.level * 0.45 : voice.phase === 'listen' ? voice.level : voice.phase === 'think' ? 0.12 : 0;
			amp += (live - amp) * 0.18;
			voice.level *= 0.93;
			h = h.map((_, i) => {
				const mid = 1 - Math.abs(i - (N - 1) / 2) / N;
				const wave = calm ? 0.6 : 0.5 + 0.5 * Math.sin(t / 4 + i * 1.3) * Math.sin(t / 7 + i);
				return Math.max(4, 4 + amp * 26 * mid * (0.35 + wave * 0.65));
			});
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});
	const NAMES = { sanad: 'سَنَد', wanas: 'وَنَس' } as const;
	const label = $derived(
		voice.phase === 'listen' ? (voice.heard || 'بسمعك… اتكلم 🎙️')
		: voice.phase === 'speak' ? `${NAMES[voice.who]} ${voice.who === 'wanas' ? 'بتتكلم' : 'بيتكلم'}… (دوس عشان تقاطع)`
		: voice.phase === 'think' ? (app.status || 'بيفكر…')
		: voice.note || 'دوس على الدايرة وكلّمني 👆'
	);
</script>

<div class="voice" class:dim={voice.phase === 'paused'} role="region" aria-label="مكالمة صوتية مع سَنَد ووَنَس">
	<p class="say" class:me={voice.phase === 'listen' && !!voice.heard} aria-live="polite">{label}</p>
	<div class="row">
		<span class="line"></span>
		<button class="orb" class:on={voice.phase === 'listen' || voice.phase === 'speak'} class:w={voice.phase === 'speak' && voice.who === 'wanas'} onclick={() => voice.tap()} aria-label={voice.phase === 'speak' ? 'قاطعه' : voice.phase === 'listen' ? 'خلصت كلامي' : 'اتكلم'}>
			<span class="bars">{#each h as x, i (i)}<i style="height:{x}px"></i>{/each}</span>
		</button>
		<span class="line"></span>
		<button class="x" onclick={onend} aria-label="اقفل الصوت">
			<svg width="16" height="16" viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
		</button>
	</div>
	{#if voice.firstTime || voice.phase === 'paused'}<small>كلامك بيتحوّل لكتابة بخدمة الكلام اللي في موبايلك (جوجل أو أبل). دُفعة مش بتسجّل صوتك.</small>{/if}
</div>

<style>
	.voice { display: grid; grid-template-columns: minmax(0, 1fr); width: 100%; box-sizing: border-box; min-width: 0; gap: 8px; padding: 6px 12px 10px; animation: rise 420ms var(--snap) both; }
	.say { margin: 0; text-align: center; font-size: 15px; color: var(--fg2); min-height: 22px; line-height: 1.45; max-height: 66px; overflow: hidden; }
	.say.me { color: var(--fg); font-weight: 600; }
	.row { position: relative; display: flex; align-items: center; gap: 0; }
	.line { flex: 1; height: 1px; background: linear-gradient(to var(--d, left), color-mix(in srgb, var(--fg) 45%, transparent), transparent); }
	.line:first-child { --d: right; }
	.orb { width: 62px; height: 62px; border-radius: 50%; flex: none; display: grid; place-items: center; color: #fff;
		background: radial-gradient(circle at 35% 30%, #ffc9a8, #f39a6b 55%, #e2774a); box-shadow: 0 8px 26px -8px rgba(226, 119, 74, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.35);
		transition: transform 300ms var(--snap), filter 300ms; }
	.orb.on { animation: breathe 2.4s ease-in-out infinite; }
	.orb.w { background: radial-gradient(circle at 35% 30%, #ffd2c2, #f2889a 55%, #d9667f); }
	.orb:active { transform: scale(0.92); }
	.dim .orb { filter: saturate(0.6) brightness(0.92); }
	.bars { display: flex; align-items: center; gap: 4px; height: 34px; }
	.bars i { width: 4px; border-radius: 4px; background: #fff; transition: height 60ms linear; }
	.x { position: absolute; inset-inline-end: 0; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--bg2); color: var(--fg2); box-shadow: 0 0 0 0.5px var(--sep); }
	small { text-align: center; font-size: 12px; color: var(--fg3); line-height: 1.5; }
	@keyframes breathe { 50% { box-shadow: 0 8px 34px -4px rgba(226, 119, 74, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.35); } }
	@keyframes rise { from { opacity: 0; transform: translateY(10px); } }
	:global(html[data-calm]) .orb.on { animation: none; }
</style>
