<!-- شيت الإطلاق الكبير: لقطات سريعة حوالين دايرة ثابتة، وبعدها سَنَد ووَنَس بيتزحلقوا، وتحتهم الجديد في 3 سطور.
     بيظهر لأي خبر في updates.json فيه big. «بعدين» بيرجّعه الفتحة الجاية، وأي زرار تاني بيقفله على طول. -->
<script lang="ts">
	import Ride from './Ride.svelte';
	import Cover from './Cover.svelte';
	import { app } from '#lib/app.svelte.ts';
	import { ack } from '#lib/updates.ts';
	import { drawCuts } from '#lib/cuts.ts';

	const u = $derived(app.launch);
	const ICON = {
		mic: 'M9 4.5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5.5 10.5a6.5 6.5 0 0 0 13 0M12 17v3.5',
		check: 'M4 6.5l2 2 3.5-4M4 15.5l2 2 3.5-4M13 7h7.5M13 16h7.5',
		gift: 'M4 11h16v9.5H4zM3 7h18v4H3zM12 7v13.5M12 7C7 7 7 2.5 9.5 2.5S12 7 12 7s0-4.5 2.5-4.5S17 7 12 7',
		book: 'M12 6c-2-1.5-5-2-8.5-2v14.5c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2V4C17 4 14 4.5 12 6zM12 6v14.5',
		star: 'M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z'
	};
	let ride = $state(false);

	function cuts(el: HTMLCanvasElement) {
		if (u?.big?.gift || app.calm || matchMedia('(prefers-reduced-motion: reduce)').matches) { ride = true; return; }
		const box = el.parentElement!, g = el.getContext('2d')!, d = Math.min(2, devicePixelRatio || 1);
		let id = 0, t0 = 0;
		const w = box.clientWidth, h = box.clientHeight;
		el.width = w * d; el.height = h * d; g.scale(d, d);
		const tick = (n: number) => { t0 ||= n; if (drawCuts(g, w, h, (n - t0) / 1000)) id = requestAnimationFrame(tick); else ride = true; };
		drawCuts(g, w, h, 0);
		id = requestAnimationFrame(tick);
		return { destroy: () => cancelAnimationFrame(id) };
	}
	/* دوسة على اللقطات بتعدّيها */
	const skip = () => { if (!ride) ride = true; };
	const calm = () => app.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
	const hide = () => { app.launch = null; ride = false; };
	const done = () => { if (u) ack([u.id]); hide(); };
	function go() {
		const item = u?.item;
		done();
		if (item) { app.openItem = item; app.tab = 'study'; } else app.tab = 'chat';
	}
</script>

<svelte:window onkeydown={(e) => { if (u && e.key === 'Escape') hide(); }} />

{#if u?.big}
	<div class="scrim" role="presentation"></div>
	<div class="sheet" class:full={!ride} class:named={!!u.big.name} role="dialog" aria-modal="true" aria-labelledby="launch-t">
		<div class="hero">
			{#if u.big.name}<div class="in" role="presentation" onclick={skip}><Cover name={u.big.name} cuts={!calm()} onready={skip} /></div>
			{:else if ride}<div class="in"><Ride from={1.4} /></div>{:else}<canvas use:cuts onclick={skip} aria-hidden="true"></canvas>{/if}
			<button class="x" onclick={done} aria-label="اقفل"><svg viewBox="0 0 20 20" width="17" height="17"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg></button>
		</div>
		{#if ride}<div class="tx">
			<span class="tag" style="--i:0">{u.big.gift ? 'هدية' : 'جديد'}</span>
			<h2 id="launch-t" style="--i:1">{u.title}</h2>
			<p style="--i:2">{u.body}</p>
			<ul>
				{#each u.big.points as p, k (p.text)}
					<li style="--i:{k * 2 + 4}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={ICON[p.icon]} pathLength="1" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" /></svg><span>{p.text}</span></li>
				{/each}
			</ul>
			{#if u.big.name}<p class="fam" style="--i:11"><b dir="ltr">Zagal</b> للتحديث الخفيف، <b dir="ltr">Mawwal</b> للكبير، و<b dir="ltr">Ostoura</b> مستنية دُفعة 1.0</p>{/if}
		</div>
		<div class="act">
			<button class="go" onclick={go}>{u.big.cta ?? 'يلا نجرّب'}</button>
			<button class="later" onclick={hide}>بعدين</button>
		</div>{/if}
	</div>
{/if}

<style>
	.scrim { position: fixed; inset: 0; z-index: 60; background: rgba(0, 0, 0, 0.6); animation: f 300ms both; }
	@keyframes f { from { opacity: 0; } }
	.sheet { position: fixed; z-index: 61; inset: calc(var(--safe-t) + 14px) 0 0; max-width: 520px; margin: 0 auto; display: flex; flex-direction: column; overflow: hidden; border-radius: 30px 30px 0 0; background: #1d1c1b; color: #f7f3ea; box-shadow: 0 -20px 70px -10px rgba(0, 0, 0, 0.7); animation: up var(--spring-d) var(--spring) both; }
	@keyframes up { from { transform: translateY(105%); } }
	.hero { position: relative; flex: none; height: 43%; min-height: 130px; overflow: hidden; background: #171412; transition: height 760ms var(--spring); }
	.named .hero { height: 37%; }
	.sheet.full .hero { height: 100%; }
	.full .hero canvas { cursor: pointer; }
	.hero canvas { display: block; width: 100%; height: 100%; }
	.in { width: 100%; height: 100%; animation: in 420ms ease-out both; }
	@keyframes in { from { filter: brightness(3); transform: scale(1.06); } }
	.x { position: absolute; top: 14px; inset-inline-end: 14px; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; color: #fff; background: rgba(20, 18, 24, 0.72); transition: transform 300ms var(--snap); }
	.x:active { transform: scale(0.9); }
	.tx { flex: 1; min-height: 0; overflow: auto; padding: 18px 22px 12px; }
	.tx > *, li { animation: tx 620ms calc(180ms + var(--i, 0) * 70ms) var(--spring) both; }
	ul { animation: none !important; }
	@keyframes tx { from { opacity: 0; transform: translateY(14px); } }
	.tag { display: inline-block; padding: 3px 12px; border-radius: 99px; font-size: 13px; font-weight: 600; color: #ffb48f; background: #4a2417; }
	h2 { margin: 9px 0 4px; font-size: 23px; line-height: 1.35; text-wrap: balance; }
	p { margin: 0; color: rgba(247, 243, 234, 0.74); font-size: 16px; line-height: 1.55; }
	ul { list-style: none; margin: 13px 0 0; padding: 0; display: grid; gap: 10px; }
	li { display: grid; grid-template-columns: 24px 1fr; gap: 13px; font-size: 15.5px; line-height: 1.5; }
	li svg { color: #f0a582; margin-top: 2px; }
	li svg path { stroke-dasharray: 1; animation: ink 900ms calc(420ms + var(--i, 0) * 70ms) ease-out both; }
	@keyframes ink { from { stroke-dashoffset: 1; } }
	.fam { margin-top: 14px; font-size: 14px; } .fam b { color: #f0a582; font-weight: 600; }
	.act { flex: none; animation: tx 620ms 760ms var(--spring) both; display: grid; gap: 9px; padding: 12px 20px calc(var(--safe-b) + 16px); box-shadow: 0 -18px 18px -6px #1d1c1b; position: relative; }
	.act button { height: 52px; border-radius: 99px; font-size: 17px; font-weight: 700; transition: transform 300ms var(--snap); }
	.act button:active { transform: scale(0.97); }
	.go { position: relative; overflow: hidden; background: #f7f3ea; color: #1d1c1b; }
	.go::after { content: ''; position: absolute; inset: 0; background: linear-gradient(105deg, transparent 38%, rgba(217, 119, 87, 0.35) 50%, transparent 62%); transform: translateX(-100%); animation: shine 3.4s 1.8s ease-in-out infinite; }
	@keyframes shine { 35%, 100% { transform: translateX(100%); } }
	.later { background: #35322f; color: #f7f3ea; }
	@media (prefers-reduced-motion: reduce) { .hero { transition: none; } .tx > *, li, li svg path, .act, .go::after, .in { animation: none; } }
	:global([data-calm]) .tx > *, :global([data-calm]) li, :global([data-calm]) li svg path, :global([data-calm]) .act, :global([data-calm]) .go::after, :global([data-calm]) .in { animation: none; }
</style>
