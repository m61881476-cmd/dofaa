<!-- المقالي: تقراه، وبعدين تخبّي الكلام المهم وتدوس عليه لو نسيته، وبعدين تسمّعه جزء جزء كتابة أو صوت -->
<script lang="ts">
	import { ESSAYS, hits } from '#lib/essay.ts';
	import type { Item, Subject } from '#lib/finals.ts';
	import { parts } from '#lib/chat.ts';
	import { app } from '#lib/app.svelte.ts';
	import { xp } from '#lib/xp.svelte.ts';
	import { now } from '#lib/clock.ts';
	import { shareWa } from '#lib/share.ts';
	import { untrack } from 'svelte';
	import Character from './Character.svelte';
	let { item, subject, onclose }: { item: Item; subject: Subject; onclose: () => void } = $props();
	const e = untrack(() => ESSAYS[item.file]);
	const MODES = [{ id: 'read', t: 'اقرا' }, { id: 'hide', t: 'خبّي' }, { id: 'say', t: 'سمّع' }] as const;
	let mode = $state<(typeof MODES)[number]['id']>('read');
	let open = $state<Record<string, boolean>>({});
	let said = $state<string[]>(untrack(() => e.secs.map(() => '')));
	let checked = $state<boolean[]>(untrack(() => e.secs.map(() => false)));
	const got = $derived(e.secs.map((s, i) => hits(said[i], s)));
	const n = $derived(got.flat().filter(Boolean).length), all = untrack(() => e.secs.reduce((a, s) => a + s.keys.length, 0));
	const finished = $derived(checked.every(Boolean));
	function check(i: number) {
		checked[i] = true;
		if (checked.every(Boolean) && !xp.done.includes(item.id)) xp.toggleDone(item.id, subject.items.map((x) => x.id));
	}
	function set(m: typeof mode) { mode = m; open = {}; document.querySelector('.essay article')?.scrollTo({ top: 0 }); }

	/* الصوت: نفس خدمة الكتابة بتاعة المتصفح */
	type SR = { lang: string; continuous: boolean; interimResults: boolean; start(): void; stop(): void; abort(): void; onresult: ((ev: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((ev: { error: string }) => void) | null };
	const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
	const C = W.SpeechRecognition ?? W.webkitSpeechRecognition;
	let mic = $state(-1), err = $state('');
	let sr: SR | null = null;
	function talk(i: number) {
		if (mic === i) { sr?.stop(); return; }
		sr?.abort(); err = '';
		if (!C) return;
		const r = new C(), base = said[i];
		let fin = '';
		r.lang = 'ar-EG'; r.continuous = true; r.interimResults = true;
		r.onresult = (ev) => { let live = ''; for (let k = ev.resultIndex; k < ev.results.length; k++) { const x = ev.results[k]; if (x.isFinal) fin += ' ' + x[0].transcript; else live += x[0].transcript; } said[i] = (base + fin + ' ' + live).trim(); };
		r.onerror = (ev) => { err = ev.error === 'not-allowed' ? 'اسمح بالمايك من إعدادات المتصفح، أو اكتبها.' : ev.error === 'network' ? 'الصوت محتاج نت. اكتبها دلوقتي.' : ''; };
		r.onend = () => { if (sr === r) { mic = -1; if (said[i].trim()) check(i); } };
		sr = r; mic = i;
		try { r.start(); } catch { mic = -1; }
	}
	$effect(() => {
		const k = (ev: KeyboardEvent) => ev.key === 'Escape' && onclose();
		addEventListener('keydown', k);
		return () => { removeEventListener('keydown', k); sr?.abort(); };
	});
</script>

<div class="essay" role="dialog" aria-label={item.title}>
	<header>
		<button class="x" onclick={onclose} aria-label="قفل"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>
		<div class="t"><b>السؤال الأول · مقالي</b><small>{subject.emoji} {subject.short} · 10 درجات</small></div>
		<span class="x ghost"></span>
	</header>
	<div class="seg" role="tablist" style="--k:{MODES.findIndex((m) => m.id === mode)}">
		{#each MODES as m (m.id)}<button role="tab" aria-selected={mode === m.id} onclick={() => set(m.id)}>{m.t}</button>{/each}<i></i>
	</div>
	<article>
		<div class="q"><p>{e.q}</p><small>{e.src}</small></div>
		<p class="tip">{mode === 'read' ? 'اقراه مرتين بصوتك. الكلام العريض هو اللي المصحّح بيدوّر عليه.' : mode === 'hide' ? 'حاول تكمّل من دماغك، ودوس على أي مربع لو نسيته.' : 'اكتب أو اتكلم اللي فاكره بأسلوبك، وهقولك ناقصك إيه.'}</p>
		{#each e.secs as s, i (s.t)}
			<section>
				<h3>{s.t}</h3>
				{#if mode === 'say'}
					<small class="hint">{s.hint}</small>
					<div class="in">
						<textarea rows="3" bind:value={said[i]} placeholder="اللي فاكره…" oninput={() => (checked[i] = false)} aria-label="سمّع {s.t}"></textarea>
						{#if C}<button class="mic" class:on={mic === i} onclick={() => talk(i)} aria-label={mic === i ? 'وقّف' : 'اتكلم'}><svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg></button>{/if}
					</div>
					{#if mic === i}<p class="hint">سامعك… دوس تاني لما تخلص</p>{/if}
					{#if checked[i]}
						<ul class="keys">{#each s.keys as k, j (k.k)}<li class:hit={got[i][j]}>{got[i][j] ? '✓' : '○'} {k.k}</li>{/each}</ul>
						{#if !got[i].every(Boolean)}<details><summary>اعرض النص</summary><p class="x-t">{#each parts(s.x) as p, j (j)}{#if p.b}<b>{p.t}</b>{:else}{p.t}{/if}{/each}</p></details>{/if}
					{:else if mic !== i}
						<button class="chk" disabled={!said[i].trim()} onclick={() => check(i)}>شوف جبت إيه</button>
					{/if}
				{:else}
					<p class="x-t">{#each parts(s.x) as p, j (j)}{#if !p.b}{p.t}{:else if mode === 'hide' && !open[i + '-' + j]}<button class="cz" onclick={() => (open[i + '-' + j] = true)} aria-label="اظهر الكلمة">{p.t}</button>{:else}<b class:fresh={mode === 'hide'}>{p.t}</b>{/if}{/each}</p>
				{/if}
			</section>
		{/each}
		{#if err}<p class="err">{err}</p>{/if}
		{#if mode === 'say' && finished}
			<div class="end pop"><Character who="wanas" size={64} mood="happy" /><b>{n} من {all}</b><p>{n / all >= 0.8 ? 'السؤال ده بقى في جيبك 🔥' : n / all >= 0.5 ? 'حلو 👏 بص على اللي ناقص وسمّعه مرة كمان.' : 'بداية كويسة 🤍 ارجع لـ«خبّي» مرة وتعالى سمّع تاني.'}</p></div>
		{/if}
		{#if mode !== 'say'}<button class="next" onclick={() => set(mode === 'read' ? 'hide' : 'say')}>{mode === 'read' ? 'قريته، خبّي الكلام المهم' : 'جاهز أسمّع'}</button>
		{:else if finished}<button class="next" onclick={() => { onclose(); app.openItem = e.id === 'prod' ? 'prod-theory' : `${e.id}-mock`; }}>{e.id === 'prod' ? 'اللي بعده: السؤال التاني' : 'اللي بعده: المحاكاة'}</button>{/if}
		<button class="wa" onclick={() => shareWa('essay', app.track, now())}>💬 ابعت الإجابة على واتساب</button>
	</article>
</div>

<style>
	.essay { position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column; background: var(--bg); animation: up var(--spring-d) var(--spring) both; }
	@keyframes up { from { transform: translateY(100%); } }
	header { display: flex; align-items: center; gap: 10px; padding: calc(var(--safe-t) + 8px) 12px 8px; }
	.x { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); flex: none; }
	.ghost { visibility: hidden; }
	.t { flex: 1; display: grid; text-align: center; }
	.t small { color: var(--fg2); font-size: 12px; }
	.seg { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); margin: 4px 16px 8px; padding: 3px; border-radius: 12px; background: var(--fill2); isolation: isolate; }
	.seg button { padding: 8px 0; font-size: 15px; font-weight: 600; }
	.seg i { position: absolute; z-index: -1; inset-block: 3px; inset-inline-start: 3px; width: calc((100% - 6px) / 3); border-radius: 10px; background: var(--bg2); box-shadow: 0 1px 4px rgba(0, 0, 0, 0.14); transform: translateX(calc(var(--k) * -100%)); transition: transform 420ms var(--spring); }
	article { flex: 1; overflow-y: auto; padding: 8px 16px calc(var(--safe-b, 0px) + 32px); max-width: 720px; width: 100%; margin: 0 auto; box-sizing: border-box; }
	p { margin: 0; }
	.q { padding: 16px; border-radius: 20px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); }
	.q p { font-size: 17px; font-weight: 600; line-height: 1.8; }
	.q small { display: block; margin-top: 8px; color: var(--fg2); font-size: 13.5px; }
	.tip { margin: 14px 4px 4px; font-size: 14.5px; line-height: 1.7; color: var(--fg2); }
	section { padding: 16px 0; border-bottom: 0.5px solid var(--sep); }
	h3 { margin: 0 0 6px; font-size: 17px; }
	.x-t { font-size: 17px; line-height: 2.05; }
	.cz { display: inline; padding: 1px 6px; border-radius: 8px; background: var(--fill); color: transparent; font-weight: 700; line-height: 1.5; -webkit-box-decoration-break: clone; box-decoration-break: clone; user-select: none; }
	.cz:active { background: var(--fill2); }
	.fresh { animation: show 400ms both; color: var(--accent); }
	@keyframes show { from { opacity: 0; } }
	.hint { color: var(--fg2); font-size: 13.5px; }
	.in { position: relative; margin-top: 8px; }
	textarea { width: 100%; box-sizing: border-box; padding: 12px 14px; padding-inline-end: 56px; border: 0; border-radius: 16px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); color: var(--fg); font: inherit; font-size: 16px; line-height: 1.7; resize: vertical; }
	.mic { position: absolute; inset-inline-end: 8px; bottom: 14px; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--fill2); }
	.mic.on { background: #d97757; color: #fff; animation: beat 1.2s ease-in-out infinite; }
	@keyframes beat { 50% { box-shadow: 0 0 0 8px color-mix(in srgb, #d97757 22%, transparent); } }
	.keys { list-style: none; display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 0; padding: 0; }
	.keys li { padding: 5px 11px; border-radius: 99px; background: var(--fill2); color: var(--fg2); font-size: 14px; }
	.keys li.hit { background: color-mix(in srgb, #34c759 16%, transparent); color: var(--fg); }
	details { margin-top: 10px; } summary { font-size: 14.5px; font-weight: 600; color: var(--accent); }
	.chk { margin-top: 8px; padding: 10px 16px; border-radius: 99px; background: var(--fill); font-weight: 600; font-size: 14.5px; }
	.chk:disabled { opacity: 0.45; }
	.err { margin-top: 10px; color: #ff3b30; font-size: 14px; }
	.end { display: grid; justify-items: center; gap: 4px; margin-top: 20px; text-align: center; }
	.end b { font-size: 28px; }
	.next { display: block; width: 100%; margin: 20px 0 10px; padding: 15px; border-radius: 16px; background: var(--btn); color: var(--btn-ink); font-size: 16.5px; font-weight: 700; }
	.wa { display: block; width: 100%; padding: 13px; border-radius: 16px; background: var(--fill2); font-size: 15px; font-weight: 600; }
	@media (prefers-reduced-motion: reduce) { .essay, .mic.on, .fresh { animation: none; } }
</style>
