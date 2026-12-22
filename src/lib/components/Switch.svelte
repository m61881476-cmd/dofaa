<!-- كارت «المادة الجاية بدأت»: بيظهر مرة واحدة الساعة 12 بعد كل امتحان (js شبه مذاكِر js/season.js).
     كل مادة ليها مشهد وحركة: مطرقة القاضي، لوحة إعلانات بتنور، رسم بياني بيترسم، شريط أخبار عاجل، وفي الآخر «6 من 6».
     سَنَد ووَنَس بيقدّموه. «ابدأ» بيفتح أول حاجة في المادة، و«بعدين» بيقفله. -->
<script lang="ts">
	import Character from './Character.svelte';
	import { app } from '#lib/app.svelte.ts';
	import { SEASONS } from '#lib/season.ts';
	import { SUBJECTS, daysLeft, whenText, dateText, forTrack } from '#lib/finals.ts';
	import { firstName } from '#lib/store.ts';
	import { now as clock } from '#lib/clock.ts';

	let { id, onclose }: { id: string; onclose: () => void } = $props();
	const s = $derived(SEASONS[id]);
	const subj = $derived(SUBJECTS.find((x) => x.id === id));
	const first = $derived(subj ? forTrack(subj.items, app.track)[0] : undefined);
	const left = $derived(subj ? daysLeft(subj.exam, clock()) : 0);
	const nm = $derived(firstName(app.name));
	let on = $state(false);
	$effect(() => { const t = requestAnimationFrame(() => requestAnimationFrame(() => (on = true))); app.viewing = true; const k = (e: KeyboardEvent) => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => { cancelAnimationFrame(t); removeEventListener('keydown', k); app.viewing = false; }; });
	function close() { on = false; setTimeout(onclose, 360); }
	function go() {
		if (first) { app.openItem = first.id; app.tab = 'study'; }
		else if (s) { app.tab = 'chat'; app.ask = s.ask; }
		close();
	}
	const bulbs = Array.from({ length: 18 }, (_, i) => i);
	const conf = Array.from({ length: 28 }, (_, i) => ({ k: i, x: (i * 37) % 100, c: ['#ff2d55', '#ffcc00', '#34c759', '#0a84ff', '#af52de', '#ff9500'][i % 6] }));
	const ticker = $derived(subj ? `دُفعة بقت ${subj.short} · امتحان ${subj.short} ${dateText(subj.exam)} الساعة 10 · سَنَد ووَنَس معاك لحد آخر امتحان · ` : '');
</script>

<div class="root" class:on role="presentation">
	<div class="scrim" onclick={close} role="presentation"></div>
	<div class="sheet" class:shake={id === 'law'} role="dialog" aria-modal="true" aria-labelledby="sw-t">
		<button class="x" onclick={close} aria-label="اقفل"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>
		{#if id === 'end'}
			<div class="top" style="--c1:#1d1d1f;--c2:#ff9500">
				<div class="sc party" aria-hidden="true">
					{#each conf as c (c.k)}<i style="--k:{c.k};--x:{c.x}%;--c:{c.c}"></i>{/each}
					<div class="pnum"><b>6</b><small>من 6</small></div>
					<div class="ticks">{#each ['🧾', '🏭', '⚖️', '📣', '📊', '📈'] as e, k (e)}<span style="--k:{k}">{e}</span>{/each}</div>
				</div>
			</div>
			<div class="body">
				<span class="badge"><i></i>خلّصنا الترم 🎉</span>
				<h2 id="sw-t">6 من 6{nm ? ` يا ${nm}` : ''}!</h2>
				<p class="desc">المحاسبة، والإنتاج، والقانون، والتسويق، والإحصاء، والاقتصاد. كله خلص.</p>
				<div class="duo"><span class="c"><Character who="hero" size={58} mood="happy" /></span><span class="say">فخورين بيك جدًا 🤍<small>وَنَس: ارتاح بقى، إنت تستاهل.</small></span><span class="c"><Character who="wanas" size={52} mood="happy" /></span></div>
				<div class="btns"><button class="go" onclick={close}>شكرًا يا سَنَد ووَنَس 🤍</button></div>
			</div>
		{:else if s && subj}
			<div class="top" style="--c1:{s.c1};--c2:{s.c2}">
				{#if s.scene === 'gavel'}
					<svg class="sc gavel" viewBox="0 0 320 150" aria-hidden="true">
						<g class="rings"><ellipse cx="196" cy="124" rx="30" ry="7" /><ellipse cx="196" cy="124" rx="30" ry="7" /></g>
						<rect x="160" y="118" width="72" height="16" rx="4" fill="#6d4321" /><rect x="166" y="112" width="60" height="10" rx="3" fill="#8d5a2b" />
						<g class="ham"><rect x="196" y="40" width="10" height="92" rx="4" fill="#a8693a" transform="rotate(-90 201 86)" /><rect x="152" y="58" width="34" height="56" rx="7" fill="#6d4321" /><rect x="152" y="64" width="34" height="8" fill="#8d5a2b" /><rect x="152" y="98" width="34" height="8" fill="#8d5a2b" /></g>
						<g class="scale" fill="none" stroke="#e9d5ff" stroke-width="3" stroke-linecap="round"><path d="M64 34v78M40 112h48M34 50h60" /><path d="M34 50l-12 30h24zM94 50l-12 30h24z" fill="rgba(233,213,255,.25)" /></g>
						<text class="gtxt" x="250" y="40" text-anchor="middle">الجلسة اتفتحت</text>
					</svg>
				{:else if s.scene === 'board'}
					<div class="sc board" aria-hidden="true">
						<div class="frame">
							{#each bulbs as k (k)}<i style="--k:{k}"></i>{/each}
							<div class="in"><small>إعلان مهم!</small><b>{subj.short}</b></div>
						</div>
						<div class="legs"><span></span><span></span></div>
					</div>
				{:else if s.scene === 'chart'}
					<svg class="sc chart" viewBox="0 0 320 150" aria-hidden="true">
						<g stroke="rgba(255,255,255,.18)" fill="none"><path d="M40 20v104h250" /><path d="M40 98h250M40 72h250M40 46h250" stroke-dasharray="3 6" /></g>
						<g class="bars">{#each [30, 52, 40, 70, 58] as h, i (i)}<rect x={58 + i * 46} y={124 - h} width="22" height={h} rx="3" style="--k:{i}" />{/each}</g>
						<path class="line" pathLength="1" d="M48 112C90 104 104 80 140 84S200 52 226 50 270 28 286 26" />
						{#each [[48, 112], [140, 84], [226, 50], [286, 26]] as p, i (i)}<circle class="dot" cx={p[0]} cy={p[1]} r="5" style="--k:{i}" />{/each}
						<text class="sig" x="296" y="140" text-anchor="end">Σ x̄ σ</text>
					</svg>
				{:else}
					<div class="sc news" aria-hidden="true">
						<div class="studio"><span class="live">● LIVE</span><svg class="globe" viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" /><ellipse cx="30" cy="30" rx="10" ry="24" /><path d="M6 30h48M10 18h40M10 42h40" /></svg><b class="head">نشرة {subj.short}</b></div>
						<div class="bar"><span class="tag">عاجل</span><div class="run"><div class="mv"><span>{ticker}</span><span>{ticker}</span></div></div></div>
					</div>
				{/if}
			</div>
			<div class="body">
				<span class="badge"><i></i>المادة الجاية بدأت</span>
				<h2 id="sw-t">{s.title}</h2>
				<p class="desc">من دلوقتي لحد امتحان {subj.short}، دُفعة كله {subj.short} وبس.</p>
				<div class="duo"><span class="c"><Character who={id === 'law' ? 'lawyer' : 'sanad'} size={56} mood="happy" /></span><span class="say">{s.sanad}<small>وَنَس: {s.wanas}</small></span><span class="c"><Character who="wanas" size={50} mood="happy" /></span></div>
				<ul class="rows">
					<li style="--i:0"><span>⏳</span><span>امتحان {subj.short} <b>{whenText(left)}، {dateText(subj.exam)} الساعة 10</b></span></li>
					{#if first}<li style="--i:1"><span>🎯</span><span>أول خطوة: <b>{first.title}</b>. {first.note}.</span></li>
					{:else}<li style="--i:1"><span>🎯</span><span>أول خطوة: اسأل سَنَد عن شكل امتحان {subj.short} والملغي وأهم الأسئلة المتوقعة.</span></li>{/if}
				</ul>
				<div class="btns"><button class="go" onclick={go}>{first ? `ابدأ: ${first.title}` : `اسأل سَنَد عن ${subj.short}`}</button><button class="later" onclick={close}>بعدين</button></div>
			</div>
		{/if}
	</div>
</div>

<style>
	.root { position: fixed; inset: 0; z-index: 90; display: flex; align-items: flex-end; justify-content: center; direction: rtl; }
	.scrim { position: absolute; inset: 0; background: rgba(0, 0, 0, .55); opacity: 0; transition: opacity .35s; }
	.sheet { position: relative; width: min(560px, 100%); max-height: 94vh; overflow: auto; background: #0e0e12; color: #fff; border-radius: 26px 26px 0 0; transform: translateY(100%); transition: transform .45s cubic-bezier(.2, .9, .25, 1); padding-bottom: max(18px, env(safe-area-inset-bottom)); }
	.on .scrim { opacity: 1; } .on .sheet { transform: none; }
	.on .sheet.shake { animation: shake .3s .95s 2; }
	@keyframes shake { 25% { translate: 0 2px; } 75% { translate: 0 -2px; } }
	.x { position: absolute; top: 12px; left: 12px; z-index: 3; width: 32px; height: 32px; border-radius: 50%; border: 0; background: rgba(255, 255, 255, .16); color: #fff; display: grid; place-items: center; cursor: pointer; }
	.top { position: relative; height: 170px; overflow: hidden; background: radial-gradient(120% 90% at 70% 0%, var(--c2), var(--c1) 62%, #0e0e12); border-radius: 26px 26px 0 0; }
	.sc { position: absolute; inset: 0; width: 100%; height: 100%; }
	.body { padding: 16px 20px 6px; }
	.badge { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 800; padding: 5px 11px; border-radius: 999px; background: rgba(255, 255, 255, .1); border: 1px solid rgba(255, 255, 255, .18); opacity: 0; transform: translateY(8px); animation: up .5s .35s forwards; }
	.badge i { width: 7px; height: 7px; border-radius: 50%; background: #34c759; animation: pulse 1.6s infinite; }
	h2 { font-size: 34px; line-height: 1.2; margin: 10px 0 2px; font-weight: 900; opacity: 0; transform: translateY(10px) scale(.96); animation: up .55s .5s forwards; }
	.desc { margin: 0; color: rgba(255, 255, 255, .72); font-size: 15px; opacity: 0; animation: up .5s .62s forwards; }
	.duo { display: flex; align-items: flex-end; gap: 8px; margin: 14px 0 8px; opacity: 0; animation: up .5s .75s forwards; }
	.duo .c { flex: none; }
	.say { flex: 1; background: #fff; color: #111; border-radius: 16px; padding: 9px 12px; font-weight: 800; font-size: 15px; line-height: 1.5; }
	.say small { display: block; font-weight: 500; color: #555; font-size: 12.5px; }
	.rows { list-style: none; margin: 10px 0 0; padding: 0; display: grid; gap: 8px; }
	.rows li { display: flex; gap: 10px; align-items: flex-start; background: rgba(255, 255, 255, .06); border-radius: 14px; padding: 10px 12px; font-size: 14px; line-height: 1.55; opacity: 0; transform: translateX(-12px); animation: up .45s calc(.9s + var(--i) * .12s) forwards; }
	.btns { display: grid; gap: 6px; margin-top: 14px; opacity: 0; animation: up .5s 1.2s forwards; }
	.go { background: #fff; color: #111; font: inherit; font-weight: 800; font-size: 16px; padding: 14px; border: 0; border-radius: 14px; cursor: pointer; }
	.later { background: none; border: 0; color: rgba(255, 255, 255, .6); font: inherit; padding: 8px; cursor: pointer; }
	@keyframes up { to { opacity: 1; transform: none; } }
	@keyframes fade { to { opacity: 1; } }
	@keyframes pulse { 50% { opacity: .35; } }
	/* القانون */
	.gavel .ham { transform-origin: 201px 128px; transform: rotate(-38deg); animation: hit 1.5s .3s cubic-bezier(.5, 0, .3, 1) 2 both; }
	@keyframes hit { 0% { transform: rotate(-38deg); } 38% { transform: rotate(-46deg); } 52% { transform: rotate(2deg); } 60% { transform: rotate(-4deg); } 100% { transform: rotate(-38deg); } }
	.gavel .rings ellipse { fill: none; stroke: #e9d5ff; stroke-width: 2; opacity: 0; transform-origin: 196px 124px; animation: ring 1.5s .3s 2; }
	.gavel .rings ellipse:nth-child(2) { animation-delay: .42s; }
	@keyframes ring { 0%, 50% { opacity: 0; transform: scale(.6); } 55% { opacity: .9; } 100% { opacity: 0; transform: scale(2.4); } }
	.gavel .scale { transform-origin: 64px 34px; animation: sway 3s ease-in-out infinite; }
	@keyframes sway { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
	.gtxt { fill: #fff; font: 900 22px system-ui, sans-serif; opacity: 0; animation: fade .4s 1.15s forwards; }
	/* التسويق */
	.board { display: flex; flex-direction: column; align-items: center; justify-content: center; }
	.frame { position: relative; width: 78%; height: 96px; border-radius: 12px; background: #1a0a10; border: 3px solid #ffcc00; box-shadow: 0 0 30px rgba(255, 45, 85, .45); }
	.frame > i { position: absolute; width: 7px; height: 7px; border-radius: 50%; background: #ffcc00; opacity: .25; animation: bulb 1s calc(var(--k) * .06s) infinite; }
	.frame > i:nth-child(-n+9) { top: -5px; left: calc(var(--k) * 11.5% + 2%); }
	.frame > i:nth-child(n+10) { bottom: -5px; left: calc((var(--k) - 9) * 11.5% + 2%); }
	@keyframes bulb { 50% { opacity: 1; box-shadow: 0 0 8px #ffcc00; } }
	.in { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }
	.in small { color: #ffcc00; font-weight: 700; font-size: 12px; opacity: 0; animation: fade .3s 1.4s forwards; }
	.in b { font-size: 34px; font-weight: 900; }
	.in b { color: #3a1a24; animation: lit 1.4s .45s forwards; }
	@keyframes lit { 0%, 18%, 34% { color: #3a1a24; text-shadow: none; } 10%, 26%, 44%, 100% { color: #fff; text-shadow: 0 0 6px #ff2d55, 0 0 18px #ff2d55; } }
	.legs { display: flex; gap: 120px; } .legs span { width: 6px; height: 40px; background: #3a1a24; }
	/* الإحصاء */
	.chart .bars rect { fill: rgba(255, 255, 255, .14); transform-box: fill-box; transform-origin: bottom; transform: scaleY(0); animation: bar .5s calc(.3s + var(--k) * .1s) cubic-bezier(.2, .9, .3, 1.3) forwards; }
	@keyframes bar { to { transform: none; } }
	.chart .line { fill: none; stroke: #5ff2ff; stroke-width: 4; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 1.3s .7s ease-out forwards; }
	@keyframes draw { to { stroke-dashoffset: 0; } }
	.chart .dot { fill: #fff; transform-box: fill-box; transform-origin: center; transform: scale(0); animation: dot .35s calc(.8s + var(--k) * .32s) cubic-bezier(.3, 1.6, .5, 1) forwards; }
	@keyframes dot { to { transform: none; } }
	.chart .sig { fill: rgba(255, 255, 255, .55); font: 800 16px system-ui, sans-serif; }
	/* الاقتصاد */
	.news { display: flex; flex-direction: column; justify-content: flex-end; }
	.studio { flex: 1; display: flex; align-items: center; gap: 12px; padding: 0 18px; }
	.live { position: absolute; top: 14px; right: 16px; font: 800 11px system-ui, sans-serif; color: #ff453a; animation: pulse 1s infinite; }
	.globe { width: 58px; height: 58px; flex: none; } .globe * { fill: none; stroke: #8ec5ff; stroke-width: 2; }
	.globe ellipse { animation: spin 3s linear infinite; transform-origin: 30px 30px; }
	@keyframes spin { 50% { transform: scaleX(.1); } }
	.head { font-size: 24px; font-weight: 900; opacity: 0; transform: translateY(8px); animation: up .5s .5s forwards; }
	.bar { display: flex; height: 38px; background: #fff; color: #111; font-weight: 800; font-size: 14px; transform: translateY(100%); animation: up .4s .25s forwards; }
	.tag { flex: none; display: flex; align-items: center; padding: 0 14px; background: #d70015; color: #fff; font-size: 15px; }
	.run { flex: 1; overflow: hidden; display: flex; align-items: center; white-space: nowrap; }
	.mv { display: flex; width: max-content; animation: run 16s linear infinite; will-change: transform; } .mv span { padding-inline-end: 24px; }
	@keyframes run { from { transform: translateX(0); } to { transform: translateX(50%); } }
	/* آخر الترم */
	.party > i { position: absolute; top: -12px; left: var(--x); width: 8px; height: 12px; background: var(--c); border-radius: 2px; animation: fall 2.6s calc(var(--k) * .08s) linear infinite; }
	@keyframes fall { to { transform: translateY(190px) rotate(540deg); } }
	.pnum { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 6px; }
	.pnum b { font-size: 74px; font-weight: 900; animation: popin .6s .2s cubic-bezier(.3, 1.6, .5, 1) both; } .pnum small { font-size: 20px; font-weight: 800; opacity: .8; }
	@keyframes popin { from { transform: scale(0); } }
	.ticks { position: absolute; bottom: 12px; inset-inline: 0; display: flex; justify-content: center; gap: 10px; font-size: 20px; }
	.ticks span { opacity: 0; transform: translateY(8px); animation: up .3s calc(.7s + var(--k) * .12s) forwards; }
	@media (prefers-reduced-motion: reduce) { .root :global(*) { animation-duration: .01s !important; animation-iteration-count: 1 !important; } }
</style>
