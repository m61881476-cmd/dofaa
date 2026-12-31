<!-- نموذج الامتحان: «ورقة» بشكل الامتحان، أو «تفاعلي» بتصحيح فوري. المقالي: السؤال بس، والإجابة بتظهر لما تدوس -->
<script lang="ts">
	import type { Item, Subject } from '#lib/finals.ts';
	import { EXAMS } from '#lib/exams/acc-a.ts';
	import { parts } from '#lib/chat.ts';
	import { load, save } from '#lib/store.ts';
	import { xp } from '#lib/xp.svelte.ts';
	import { untrack } from 'svelte';
	import Sticker from './Sticker.svelte';
	import { slip, silly, fixed, isVital, REACT, type React } from '#lib/slip.ts';
	import { app } from '#lib/app.svelte.ts';
	let { item, subject, onclose }: { item: Item; subject: Subject; onclose: () => void } = $props();

	const ex = untrack(() => EXAMS[item.file]);
	const live = untrack(() => item.kind === 'quiz');
	const KEY = 'quiz:' + ex.id;
	const TF = ex.tf ?? ['صح (أ)', 'خطأ (هـ)'], AB = ['أ', 'ب', 'ج', 'د', 'هـ'];
	const all = ex.parts.flatMap((p) => p.qs);
	/* الدرجة: كل عبارة بدرجة جزئها، والمسائل الإضافية مش محسوبة */
	const ptsOf = new Map(ex.parts.flatMap((p) => p.qs.map((q) => [q.n, p.extra ? 0 : (p.pts ?? 1)] as const)));
	const max = [...ptsOf.values()].reduce((a, b) => a + b, 0);
	let st = $state<{ p: Record<number, number>; paid?: boolean }>(load(KEY, { p: {} }));
	/* رد الفعل على غلطة دلوقتي (بيروح لما تقفل الورقة) */
	let react = $state<Record<number, React>>({});
	let essay = $state(false);
	/* «الغلطات بس»: يخبي اللي جاوبته صح عشان تراجع اللي وقعت فيه */
	let onlyWrong = $state(false);
	const partStat = (p: (typeof ex.parts)[number]) => ({ ok: p.qs.filter((q) => st.p[q.n] === q.a).length, n: p.qs.length, did: p.qs.filter((q) => q.n in st.p).length });
	const wrongN = $derived(all.filter((q) => q.n in st.p && st.p[q.n] !== q.a).length);
	const answered = $derived(Object.keys(st.p).length);
	const right = $derived(all.filter((q) => st.p[q.n] === q.a).length);
	const done = $derived(live && answered === all.length);
	const score = $derived(all.reduce((a, q) => a + (st.p[q.n] === q.a ? ptsOf.get(q.n)! : 0), 0));

	const lab = (q: (typeof all)[number], i: number) => (q.o ? `(${AB[i]}) ${q.o[i]}` : TF[i]);
	function pick(n: number, i: number) {
		if (!live || n in st.p) return;
		st.p[n] = i;
		if (all.find((q) => q.n === n)!.a === i) fixed(ex.id, n); else { const r = slip(ex.id, n, i); if (r) react[n] = r; }
		if (Object.keys(st.p).length === all.length && !st.paid) { st.paid = true; if (!xp.done.includes(item.id)) xp.toggleDone(item.id, subject.items.map((x) => x.id)); xp.add(10 + Math.round((score / max) * 20), `خلّصت ${ex.title.split(' · ')[0]}: ${score}/${max}`, 'exam'); }
		save(KEY, st);
	}
	function reset() { react = {}; st = { p: {}, paid: st.paid }; save(KEY, st); document.querySelector('.quiz article')?.scrollTo({ top: 0, behavior: 'smooth' }); }
	const msg = (x: number) => x >= 0.9 ? 'إيه ده!! إنت جاهز للامتحان 🔥🔥' : x >= 0.7 ? 'حلو أوي 👏 راجع غلطاتك وإنت تقفلها.' : x >= 0.5 ? 'كويس كبداية 💪 سند هيشرحلك غلطاتك.' : 'ولا يهمك 🤍 ارجع للمراجعة النهائية وجرّب تاني.';
	$effect(() => {
		const k = (e: KeyboardEvent) => e.key === 'Escape' && onclose();
		addEventListener('keydown', k);
		return () => removeEventListener('keydown', k);
	});
</script>

{#snippet essayPart()}
	<h2>{ex.essayH ?? 'الجزء الثاني: سؤال مقالي'} <small>{ex.essayPts ?? 40} {(ex.essayPts ?? 40) <= 10 ? 'درجات' : 'درجة'}</small></h2>
	<div class="stem">{#each ex.essay.q as l, i (i)}<p>{l}</p>{/each}</div>
	{#if essay}
		<div class="ans pop">{#each ex.essay.answer as l, i (i)}<p>{@render rich(l)}</p>{/each}</div>
		<button class="cta soft" onclick={() => (essay = false)}>إخفاء الإجابة</button>
	{:else}
		<button class="cta" onclick={() => (essay = true)}>👀 اظهر الإجابة النموذجية</button>
	{/if}
{/snippet}

{#snippet rich(s: string)}{#each parts(s) as p, i (i)}{#if p.b}<b>{p.t}</b>{:else}{p.t}{/if}{/each}{/snippet}

<div class="quiz" role="dialog" aria-label={item.title}>
	<header>
		<button class="x" onclick={onclose} aria-label="قفل">
			<svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
		</button>
		<div class="t"><b>{item.title}</b><small>{subject.emoji} {subject.short}{live ? ` · ${answered}/${all.length} · صح ${right}` : ' · ورقة الامتحان'}</small></div>
		<span class="x ghost"></span>
		{#if live}<i class="bar" style="--p:{answered / all.length}"></i>{/if}
	</header>
	<article>
		<div class="paper">
			{#each ex.head as h, i (i)}<p class:h0={i === 0}>{h}</p>{/each}
			<p class="nm">{ex.nm ?? 'نموذج (أ)'}</p>
		</div>
		{#if !live}<ul class="rules">{#each ex.rules as r, i (i)}<li>{r}</li>{/each}</ul>{/if}
		{#if ex.essayFirst}{@render essayPart()}{/if}
		<h2>{ex.mcq ?? 'الجزء الأول: اختيار من متعدد'} <small>{max} درجة</small></h2>
		{#each ex.parts as p, pi (pi)}
			{@const ps = partStat(p)}
			<h3 class:extra={p.extra}>{p.title}{#if live && ps.did}<span class="chip" class:full={ps.ok === ps.n}>{ps.ok}/{ps.n} ✓</span>{/if}</h3>
			<div class="stem">{#each p.stem as l, i (i)}<p>{l}</p>{/each}</div>
			{#each p.qs as q (q.n)}
				{@const mine = live ? st.p[q.n] : undefined}
				{@const has = mine !== undefined}
				<div class="q" class:ok={has && mine === q.a} class:bad={has && mine !== q.a} class:hide={onlyWrong && (!has || mine === q.a)}>
					<p class="qt"><span class="n">{q.n}</span>{q.q}{#if live && isVital(ex.id, q.n)}<em class="vital">مهم جدًا</em>{/if}{#if live && q.hot}<em class="vital">احتماله عالي</em>{/if}</p>
					<div class="opts" class:tf={!q.o}>
						{#each q.o ?? TF as o, i (i)}
							<button disabled={!live || has} class:right={has && i === q.a} class:wrong={has && i === mine && i !== q.a} onclick={() => pick(q.n, i)}>
								{#if q.o}<span class="l">{AB[i]}</span>{/if}{o}
							</button>
						{/each}
					</div>
					{#if has}
						{#if mine === q.a}
							<p class="why good">✓ صح! {@render rich(q.why)}</p>
						{:else}
							<div class="fix">
								{#if react[q.n]}<div class="re {react[q.n]}"><Sticker id={react[q.n] === 'cat' ? 'banana' : react[q.n]} size={112} /><span><b>{REACT[react[q.n]].b}</b>{REACT[react[q.n]].s}{#if react[q.n] === 'cat'}{silly(ex.id, q.n, st.p[q.n])}{/if}</span></div>{/if}
								<p><b>✗ إجابتك:</b> {lab(q, mine)}</p>
								<p><b>✓ الصح:</b> {lab(q, q.a)}</p>
								<p class="how"><b>ليه؟</b> {@render rich(q.why)}</p>
								<button class="ask" onclick={() => { app.tab = 'chat'; app.ask = `اشرحلي حل سؤال ${q.n}${ex.tag ? ' ' + ex.tag : ''}`; onclose(); }}>🧑‍🏫 سَنَد يشرحهولي خطوة خطوة</button>
							</div>
						{/if}
					{/if}
				</div>
			{/each}
		{/each}

		{#if !ex.essayFirst && !ex.noEssay}{@render essayPart()}{/if}

		{#if live && wrongN}
			<button class="cta soft wrongs" onclick={() => { onlyWrong = !onlyWrong; if (onlyWrong) app.play('clue'); document.querySelector('.quiz article')?.scrollTo({ top: 0, behavior: 'smooth' }); }}>{onlyWrong ? '👁️ اعرض كل الأسئلة' : `🎯 راجع غلطاتك بس (${wrongN})`}</button>
		{/if}

		{#if onlyWrong}<div class="re"><Sticker id="clue" size={112} /><span><b>المحققين وصلوا</b>هنمسك كل غلطة لوحدها. اطلع فوق وابدأ بالأولى.</span></div>{/if}
		{#if done}
			<div class="score pop">
				{#if score / max >= 0.9}<Sticker id="apple" size={132} /><p class="ap">كسبت التفاحة الدهبي</p>{:else}<Sticker id="flag" size={112} /><p class="ap">وصلت لخط النهاية</p>{/if}
				<b>{score}<small>/{max}</small></b>
				<p>{msg(score / max)}</p>
				<div class="bars">
					{#each ex.parts as p, pi (pi)}
						{@const ps = partStat(p)}
						<div class="br"><span>{p.title.split(' · ')[1] ?? p.title}</span><i style="--w:{ps.ok / ps.n}" class:lo={ps.ok / ps.n < 0.6}></i><small>{ps.ok}/{ps.n}</small></div>
					{/each}
				</div>
				<button class="cta" onclick={reset}>↺ حلّه تاني</button>
			</div>
		{/if}
	</article>
</div>

<style>
	.quiz { position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column; background: var(--bg); animation: vin var(--spring-d) var(--spring) both; }
	@keyframes vin { from { transform: translateY(100%); } }
	header { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: calc(var(--safe-t) + 8px) 12px 8px; border-bottom: 0.5px solid var(--sep); background: var(--glass); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }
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
	.re { display: flex; align-items: center; gap: 10px; margin: 0 0 10px; }
	.re span { display: grid; gap: 2px; line-height: 1.65; } .re b { font-size: 18px; }
	.vital { display: inline-block; margin-inline-start: 8px; padding: 0 9px; border-radius: 99px; font-style: normal; font-size: 12.5px; font-weight: 700; line-height: 1.9; color: #7a1018; background: #ffd65a; vertical-align: 1px; }
	.ap { font-weight: 700; }
	h2 { font-size: 20px; margin: 26px 0 6px; }
	h2 small { font-size: 13px; color: var(--fg2); font-weight: 500; }
	h3 { font-size: 17px; margin: 22px 0 8px; color: var(--accent); }
	h3.extra { color: #ff9500; border-top: 1px dashed var(--sep); padding-top: 18px; }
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
	.fix { display: grid; gap: 4px; margin-top: 10px; padding: 10px 12px; border-radius: 12px; background: rgba(255, 59, 48, 0.08); font-size: 14.5px; animation: fade 300ms both; }
	.fix p { margin: 0; unicode-bidi: plaintext; text-align: start; }
	.fix .how { margin-top: 4px; color: var(--fg2); }
	.ask { justify-self: start; margin-top: 6px; padding: 8px 14px; border-radius: 99px; background: var(--accent); color: #fff; font: inherit; font-size: 13.5px; font-weight: 700; }
	.why.good { color: #34c759; }
	.why { unicode-bidi: plaintext; text-align: start; margin-top: 8px; font-size: 14px; color: var(--fg2); animation: fade 300ms both; }
	@keyframes fade { from { opacity: 0; translate: 0 -4px; } }
	.ans { display: grid; gap: 8px; padding: 14px; border-radius: 16px; background: var(--bg2); box-shadow: 0 0 0 1.5px var(--accent); font-size: 15px; margin-bottom: 10px; }
	.cta { display: block; width: 100%; margin: 10px 0; padding: 13px; border-radius: 14px; background: var(--accent); color: #fff; font: inherit; font-weight: 700; }
	.cta.soft { background: var(--fill); color: var(--fg); }
	.score { display: grid; justify-items: center; gap: 6px; margin-top: 24px; padding: 20px; border-radius: 20px; background: var(--bg2); text-align: center; }
	.score b { font-size: 44px; line-height: 1; }
	.score small { font-size: 18px; color: var(--fg2); }
	.pop { animation: pop 450ms var(--bounce) both; }
	.chip { margin-inline-start: 8px; padding: 1px 9px; border-radius: 99px; background: var(--fill); color: var(--fg2); font-size: 12.5px; font-weight: 700; vertical-align: middle; font-variant-numeric: tabular-nums; }
	.chip.full { background: rgba(52, 199, 89, 0.18); color: #34c759; }
	.q.hide { display: none; }
	.bars { display: grid; gap: 6px; width: 100%; margin-top: 8px; }
	.br { display: grid; grid-template-columns: 7.5em 1fr 3em; align-items: center; gap: 8px; font-size: 13px; text-align: start; }
	.br i { height: 8px; border-radius: 99px; background: linear-gradient(90deg, #34c759 calc(var(--w) * 100%), var(--fill) 0); }
	.br i.lo { background: linear-gradient(90deg, #ff9500 calc(var(--w) * 100%), var(--fill) 0); }
	.br small { font-size: 12px; color: var(--fg2); font-variant-numeric: tabular-nums; }
	@keyframes pop { from { transform: scale(0.94); opacity: 0.4; } }
</style>
