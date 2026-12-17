<!-- نموذج الامتحان: «ورقة» بشكل الامتحان، أو «تفاعلي» بتصحيح فوري. المقالي: السؤال بس، والإجابة بتظهر لما تدوس -->
<script lang="ts">
	import type { Item, Subject } from '#lib/finals.ts';
	import { EXAMS } from '#lib/exams/acc-a.ts';
	import { parts } from '#lib/chat.ts';
	import { load, save } from '#lib/store.ts';
	import { xp } from '#lib/xp.svelte.ts';
	import Character from './Character.svelte';
	import { untrack } from 'svelte';
	let { item, subject, onclose }: { item: Item; subject: Subject; onclose: () => void } = $props();

	const ex = untrack(() => EXAMS[item.file]);
	let live = $state(untrack(() => item.kind === 'quiz'));
	const KEY = 'quiz:' + ex.id;
	const TF = ['صح (أ)', 'خطأ (هـ)'], AB = ['أ', 'ب', 'ج', 'د'];
	const all = ex.parts.flatMap((p) => p.qs);
	let st = $state<{ p: Record<number, number>; paid?: boolean }>(load(KEY, { p: {} }));
	let essay = $state(false);
	const answered = $derived(Object.keys(st.p).length);
	const right = $derived(all.filter((q) => st.p[q.n] === q.a).length);
	const done = $derived(live && answered === all.length);

	function pick(n: number, i: number) {
		if (!live || n in st.p) return;
		st.p[n] = i;
		if (Object.keys(st.p).length === all.length && !st.paid) { st.paid = true; xp.add(10 + Math.round(right / 2), `خلّصت ${ex.title.split(' · ')[0]}: ${right}/40`, 'exam'); }
		save(KEY, st);
	}
	function reset() { st = { p: {}, paid: st.paid }; save(KEY, st); document.querySelector('.quiz article')?.scrollTo({ top: 0, behavior: 'smooth' }); }
	const msg = (r: number) => r >= 36 ? 'إيه ده!! إنت جاهز للامتحان 🔥🔥' : r >= 28 ? 'حلو أوي 👏 راجع غلطاتك وإنت تقفلها.' : r >= 20 ? 'كويس كبداية 💪 سند هيشرحلك غلطاتك.' : 'ولا يهمك 🤍 ارجع للمراجعة النهائية وجرّب تاني.';
	$effect(() => {
		const k = (e: KeyboardEvent) => e.key === 'Escape' && onclose();
		addEventListener('keydown', k);
		return () => removeEventListener('keydown', k);
	});
</script>

{#snippet rich(s: string)}{#each parts(s) as p, i (i)}{#if p.b}<b>{p.t}</b>{:else}{p.t}{/if}{/each}{/snippet}

<div class="quiz" role="dialog" aria-label={item.title}>
	<header>
		<button class="x" onclick={onclose} aria-label="قفل">
			<svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
		</button>
		<div class="t"><b>{item.title}</b><small>{subject.emoji} {subject.short}{live ? ` · ${answered}/40 · صح ${right}` : ' · ورقة الامتحان'}</small></div>
		<span class="x ghost"></span>
		<div class="mode">{#each [[true, '✅ تفاعلي'], [false, '📝 الورقة']] as [v, l] (l)}<button class:on={live === v} onclick={() => (live = v as boolean)}>{l}</button>{/each}</div>
		{#if live}<i class="bar" style="--p:{answered / all.length}"></i>{/if}
	</header>
	<article>
		<div class="paper">
			{#each ex.head as h, i (i)}<p class:h0={i === 0}>{h}</p>{/each}
			<p class="nm">نموذج (أ)</p>
		</div>
		{#if !live}<ul class="rules">{#each ex.rules as r, i (i)}<li>{r}</li>{/each}</ul>{/if}
		<h2>الجزء الأول: اختيار من متعدد <small>40 درجة</small></h2>
		{#each ex.parts as p, pi (pi)}
			<h3>{p.title}</h3>
			<div class="stem">{#each p.stem as l, i (i)}<p>{l}</p>{/each}</div>
			{#each p.qs as q (q.n)}
				{@const mine = live ? st.p[q.n] : undefined}
				{@const has = mine !== undefined}
				<div class="q" class:ok={has && mine === q.a} class:bad={has && mine !== q.a}>
					<p class="qt"><span class="n">{q.n}</span>{q.q}</p>
					<div class="opts" class:tf={!q.o}>
						{#each q.o ?? TF as o, i (i)}
							<button disabled={!live || has} class:right={has && i === q.a} class:wrong={has && i === mine && i !== q.a} onclick={() => pick(q.n, i)}>
								{#if q.o}<span class="l">{AB[i]}</span>{/if}{o}
							</button>
						{/each}
					</div>
					{#if has}<p class="why">{mine === q.a ? '✓ ' : '✗ '}{@render rich(q.why)}</p>{/if}
				</div>
			{/each}
		{/each}

		<h2>الجزء الثاني: سؤال مقالي <small>40 درجة</small></h2>
		<div class="stem">{#each ex.essay.q as l, i (i)}<p>{l}</p>{/each}</div>
		{#if essay}
			<div class="ans pop">{#each ex.essay.answer as l, i (i)}<p>{@render rich(l)}</p>{/each}</div>
			<button class="cta soft" onclick={() => (essay = false)}>إخفاء الإجابة</button>
		{:else}
			<button class="cta" onclick={() => (essay = true)}>👀 اظهر الإجابة النموذجية</button>
		{/if}

		{#if done}
			<div class="score pop">
				<Character who="wanas" size={64} mood="happy" />
				<b>{right}<small>/40</small></b>
				<p>{msg(right)}</p>
				<button class="cta" onclick={reset}>↺ حلّه تاني</button>
			</div>
		{/if}
	</article>
</div>

<style>
	.quiz { position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column; background: var(--bg); animation: vin var(--spring-d) var(--spring) both; }
	@keyframes vin { from { transform: translateY(100%); } }
	header { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: calc(var(--safe-t) + 8px) 12px 8px; border-bottom: 0.5px solid var(--sep); background: var(--glass); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }
	.mode { flex-basis: 100%; display: flex; justify-content: center; gap: 2px; padding: 2px; margin: 2px auto 0; max-width: 260px; border-radius: 10px; background: var(--fill); }
	.mode button { flex: 1; padding: 6px 10px; border-radius: 8px; font: inherit; font-size: 13.5px; color: var(--fg); }
	.mode .on { background: var(--bg2); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15); font-weight: 700; }
	.bar { position: absolute; inset-inline: 0; bottom: -1px; height: 3px; background: var(--accent); transform-origin: right; transform: scaleX(var(--p)); transition: transform 500ms var(--spring); }
	.x { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--fg); flex: none; }
	.ghost { visibility: hidden; }
	.t { flex: 1; display: grid; text-align: center; }
	.t small { color: var(--fg2); font-size: 12px; font-variant-numeric: tabular-nums; }
	article { flex: 1; overflow-y: auto; padding: 16px 16px calc(var(--safe-b, 0px) + 40px); font-size: 16px; line-height: 1.7; max-width: 720px; width: 100%; margin: 0 auto; box-sizing: border-box; }
	p { margin: 0; }
	.paper { text-align: center; padding: 16px; border-radius: 16px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); color: var(--fg2); font-size: 14px; }
	.paper .h0 { color: var(--fg); font-weight: 700; font-size: 16px; }
	.nm { display: inline-block; margin-top: 8px; padding: 2px 12px; border-radius: 99px; background: var(--fill); color: var(--fg); font-weight: 700; }
	.rules { margin: 12px 0 0; padding: 12px 28px 12px 12px; border-radius: 16px; background: var(--bg2); font-size: 14px; color: var(--fg2); }
	h2 { font-size: 20px; margin: 26px 0 6px; }
	h2 small { font-size: 13px; color: var(--fg2); font-weight: 500; }
	h3 { font-size: 17px; margin: 22px 0 8px; color: var(--accent); }
	.stem { display: grid; gap: 6px; padding: 12px 14px; border-radius: 14px; background: var(--fill2); font-size: 15px; margin-bottom: 10px; }
	.q { padding: 12px; border-radius: 16px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); margin-bottom: 10px; transition: box-shadow 300ms; }
	.q.ok { box-shadow: 0 0 0 1.5px #34c759; }
	.q.bad { box-shadow: 0 0 0 1.5px #ff3b30; animation: shake 360ms; }
	@keyframes shake { 25% { translate: 5px 0; } 50% { translate: -5px 0; } 75% { translate: 3px 0; } }
	.qt { font-weight: 600; margin-bottom: 8px; }
	.n { display: inline-grid; place-items: center; min-width: 24px; height: 24px; border-radius: 99px; margin-inline-end: 8px; background: var(--fill); font-size: 13px; font-weight: 700; }
	.opts { display: grid; gap: 6px; }
	.opts.tf { grid-template-columns: 1fr 1fr; }
	.opts button { display: flex; align-items: center; gap: 10px; text-align: start; padding: 10px 12px; border-radius: 12px; background: var(--fill2); color: var(--fg); font: inherit; font-size: 15px; transition: transform 200ms var(--snap), background 250ms; }
	.opts.tf button { justify-content: center; }
	.opts button:not(:disabled):active { transform: scale(0.97); }
	.opts button:disabled { cursor: default; }
	.l { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: var(--bg2); font-weight: 700; font-size: 13px; flex: none; }
	.right { background: rgba(52, 199, 89, 0.18) !important; animation: pop 400ms var(--bounce); }
	.wrong { background: rgba(255, 59, 48, 0.16) !important; }
	.why { unicode-bidi: plaintext; text-align: start; margin-top: 8px; font-size: 14px; color: var(--fg2); animation: fade 300ms both; }
	@keyframes fade { from { opacity: 0; translate: 0 -4px; } }
	.ans { display: grid; gap: 8px; padding: 14px; border-radius: 16px; background: var(--bg2); box-shadow: 0 0 0 1.5px var(--accent); font-size: 15px; margin-bottom: 10px; }
	.cta { display: block; width: 100%; margin: 10px 0; padding: 13px; border-radius: 14px; background: var(--accent); color: #fff; font: inherit; font-weight: 700; }
	.cta.soft { background: var(--fill); color: var(--fg); }
	.score { display: grid; justify-items: center; gap: 6px; margin-top: 24px; padding: 20px; border-radius: 20px; background: var(--bg2); text-align: center; }
	.score b { font-size: 44px; line-height: 1; }
	.score small { font-size: 18px; color: var(--fg2); }
	.pop { animation: pop 450ms var(--bounce) both; }
	@keyframes pop { from { transform: scale(0.94); opacity: 0.4; } }
</style>
