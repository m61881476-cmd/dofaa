<!-- محكمة القانون: كل حاجة لامتحان القانون في مكان واحد، ويقدّمها سَنَد ووَنَس ببدل متطقّمة. الخطة بعلامات، والمراجعة النهائية الكاملة، والمقالي العشرة بإجاباتها، والأرقام والفخاخ، والمحاكاة. كل شعبة بتشوف اللي يخصها. -->
<script module lang="ts">
	export type Tab = 'plan' | 'review' | 'essays' | 'y26' | 'nums' | 'mock';
</script>

<script lang="ts">
	import Duo from './Duo.svelte';
	import C from '#lib/court.json';
	import { LAW26 } from '#lib/law26.ts';
	import { untrack } from 'svelte';
	import { app } from '#lib/app.svelte.ts';
	import { load, save } from '#lib/store.ts';
	import { now as clock, nowMs } from '#lib/clock.ts';
	let { onclose, onopen, start = 'plan' }: { onclose: () => void; onopen: (id: string) => void; start?: Tab } = $props();
	const ext = $derived(app.track === 'ext');
	const TABS = $derived<[Tab, string][]>([['plan', 'الخطة'], ['review', 'المراجعة'], ...(ext ? [] : [['essays', 'المقالي العشرة']] as [Tab, string][]), ['y26', 'امتحان 2026'], ['nums', 'الأرقام والفخاخ'], ['mock', 'المحاكاة']]);
	let tab = $state<Tab>(untrack(() => start));
	/* ورقة شعبتك الأول، وبعدها التانية */
	const papers = $derived([...LAW26].sort((a, b) => Number(b.track === (ext ? 'ext' : 'reg')) - Number(a.track === (ext ? 'ext' : 'reg'))));
	let open26 = $state('');
	const plan = $derived(ext ? C.plan.ext : C.plan.reg);
	const review = $derived(C.review.filter((r) => !('only' in r) || r.only === (ext ? 'ext' : 'reg')));
	let ticks = $state<string[]>(load('courtDone', []));
	const tick = (id: string) => { ticks = ticks.includes(id) ? ticks.filter((x) => x !== id) : [...ticks, id]; save('courtDone', ticks); };
	const all = $derived(plan.flatMap((d, i) => d.k.map((_, j) => `${ext ? 'e' : 'r'}${i}-${j}`)));
	const doneN = $derived(all.filter((x) => ticks.includes(x)).length);
	let openE = $state<number | null>(0);
	let now = $state(nowMs());
	$effect(() => { const t = setInterval(() => (now = nowMs()), 1000); const k = (e: KeyboardEvent) => e.key === 'Escape' && onclose(); addEventListener('keydown', k); return () => { clearInterval(t); removeEventListener('keydown', k); }; });
	const ms = $derived(Math.max(0, new Date(C.exam).getTime() - now));
	const pad = (n: number) => String(n).padStart(2, '0');
	const today = $derived.by(() => { const d = clock(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; });
	$effect(() => { app.viewing = true; return () => { app.viewing = false; }; });
</script>

<div class="court" role="dialog" aria-label="محكمة القانون">
	<header>
		<button class="x" onclick={onclose} aria-label="قفل"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>
		<div class="t"><b>محكمة القانون ⚖️</b><small>{ext ? 'انتساب' : 'انتظام'} · السبت 26/12 الساعة 10</small></div>
		<span class="x ghost"></span>
	</header>
	<article>
		<div class="hero">
			<div class="top"><span class="who"><Duo fit="suit" h={62} /></span>
			<div class="say">
				<b>الجلسة بدأت يا {app.name.split(' ')[0] || 'بطل'} 👨‍⚖️</b>
				<p>أنا سَنَد ومعايا وَنَس، وده ملفك كامل لامتحان القانون. امشي على الخطة، والمراجعة دي كفاية.</p>
			</div></div>
			<div class="clock" dir="ltr">
				<span><b>{Math.floor(ms / 86_400_000)}</b><i>يوم</i></span>
				<span><b>{pad(Math.floor(ms / 3600_000) % 24)}</b><i>ساعة</i></span>
				<span><b>{pad(Math.floor(ms / 60_000) % 60)}</b><i>دقيقة</i></span>
				<span><b>{pad(Math.floor(ms / 1000) % 60)}</b><i>ثانية</i></span>
			</div>
			<p class="fmt"><b>شكل امتحانك:</b> {ext ? C.format.ext : C.format.reg}</p>
		</div>

		<nav class="tabs">{#each TABS as [id, t] (id)}<button class:on={tab === id} onclick={() => (tab = id)}>{t}</button>{/each}</nav>

		{#if tab === 'plan'}
			<p class="prog"><i style="width:{(doneN / Math.max(1, all.length)) * 100}%"></i><span>قفلت {doneN} من {all.length}</span></p>
			{#each plan as d, i (d.d)}
				<section class="card" class:now={d.d === today} class:past={d.d < today}>
					<h2>{d.t}{#if d.d === today}<em>النهارده</em>{/if}{#if 'n' in d}<small> · {d.n}</small>{/if}</h2>
					{#each d.k as k, j (j)}
						{@const id = `${ext ? 'e' : 'r'}${i}-${j}`}
						<button class="tk" class:done={ticks.includes(id)} onclick={() => tick(id)}>
							<span class="ck"><svg viewBox="0 0 20 20" width="14" height="14"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg></span>
							<span>{k}</span>
						</button>
					{/each}
				</section>
			{/each}
		{:else if tab === 'review'}
			{#each review as r (r.t)}
				<section class="card"><h2>{r.e} {r.t}</h2>{#each r.p as p, j (j)}<p>{@html p}</p>{/each}</section>
			{/each}
		{:else if tab === 'essays'}
			<p class="tip">📝 {C.answer}</p>
			{#each C.essays as e, i (e.q)}
				{@const first = i === 0 || C.essays[i - 1].b !== e.b}
				{#if first}<h3 class="bk">{e.b === 1 ? 'الكتاب الأول' : 'الكتاب الثاني'}</h3>{/if}
				<section class="card es" class:open={openE === i}>
					<button class="eh" aria-expanded={openE === i} onclick={() => (openE = openE === i ? null : i)}><span class="n">{i + 1}</span><b>{openE === i ? e.full : e.q}</b><i>‹</i></button>
					{#if openE === i}
						<div class="eb">
							{#each e.a as l, j (j)}<p class:num={l.n}>{#if l.n}<em>{e.a.slice(0, j + 1).filter((x) => x.n).length}.</em>{/if}<span>{#if l.h}<b>{l.h}</b>{' '}{/if}{l.x}</span></p>{/each}
							<div class="more"><b>زوّد دول من المقرر</b>{#each e.m as p, j (j)}<p>{@html p}</p>{/each}</div>
							<div class="keys">{#each e.k as k (k)}<span>{k}</span>{/each}</div>
						</div>
					{/if}
				</section>
			{/each}
		{:else if tab === 'y26'}
			<p class="tip">📄 ده امتحان السنة اللي فاتت، بالأسئلة زي ما جت. دوس على السؤال تظهر إجابته النموذجية. <b>شكل السنة دي مختلف:</b> {ext ? '50 صح وغلط و50 اختيار، ومفيش مقالي.' : 'اختيارات، ومقالي من العشرة بس.'}</p>
			{#each papers as w (w.track)}
				<h3 class="bk big">{w.t} <small>{w.meta}</small></h3>
				{#each w.parts as s (s.t)}
					<p class="part">{s.t}</p>
					{#each s.qs as q, i (q.full)}
						{@const on = open26 === q.full}
						<section class="card es" class:open={on}>
							<button class="eh" aria-expanded={on} onclick={() => (open26 = on ? '' : q.full)}><span class="n">{i + 1}</span><b>{q.full}</b><i>‹</i></button>
							{#if on}
								<div class="eb">
									{#if q.v}<p class="v" class:no={q.v === 'لا يجوز'} class:if={q.v === 'يجوز بشرط'}>{q.v}</p>{/if}
									{#each q.a as l, j (j)}<p class:num={l.n}>{#if l.n}<em>{q.a.slice(0, j + 1).filter((x) => x.n).length}.</em>{/if}<span>{#if l.h}<b>{l.h}</b>{' '}{/if}{l.x}</span></p>{/each}
									{#if q.m.length}<div class="more"><b>{q.essay === undefined ? 'خد بالك' : 'زوّد دول من المقرر'}</b>{#each q.m as p, j (j)}<p>{@html p}</p>{/each}</div>{/if}
									<div class="keys">{#each q.k as k (k)}<span>{k}</span>{/each}</div>
									{#if q.essay !== undefined}<p class="src">⭐ ده سؤال {q.essay + 1} في المقالي العشرة.</p>{/if}
								</div>
							{/if}
						</section>
					{/each}
				{/each}
			{/each}
			<section class="card mock"><h2>⚖️ يجوز ولا لا يجوز؟</h2><p>15 موقف زي بتوع الامتحان، بتصحيح فوري.</p><button class="go" onclick={() => onopen('law-can')}>ابدأ التدريب</button></section>
		{:else if tab === 'nums'}
			<section class="card"><h2>🔢 أرقام لازم تحفظها</h2>{#each [...C.numbers, ...(ext ? C.numbersExt : [])] as n (n)}<p class="li">{n}</p>{/each}</section>
			<section class="card"><h2>⚠️ فخاخ مشهورة</h2>{#each [...C.traps, ...(ext ? C.trapsExt : [])] as n (n)}<p class="li">{@html n}</p>{/each}</section>
		{:else}
			<section class="card mock">
				<h2>🔮 الامتحان المتوقع 2027 · {ext ? 'انتساب' : 'انتظام'}</h2>
				<p>{ext ? '50 صح وغلط + 50 اختيار، من المقرر عليك بس.' : '50 اختيار + 3 مقالي من العشرة، تختار 2.'} مواقف زي امتحان 2026، وكل سؤال احتماله عالي عليه علامة.</p>
				<button class="go" onclick={() => onopen(ext ? 'law-expected-ext' : 'law-expected-reg')}>ابدأ الامتحان المتوقع</button>
				<p class="src">ده توقّع مش ورقة مسرّبة{ext ? '.' : '، فذاكر العشرة كلهم حتى لو مش في الورقة دي.'}</p>
			</section>
			<section class="card mock">
				<h2>🎯 محاكاة امتحان القانون 2027 · {ext ? 'انتساب' : 'انتظام'}</h2>
				<p>{ext ? '50 صح وغلط + 50 اختيار، بتصحيح فوري وليه.' : '50 اختيار بتصحيح فوري + المقاليين بالإجابة النموذجية.'} حلّها مرة واحدة زي اللجنة.</p>
				<button class="go" onclick={() => onopen(ext ? 'law-mock-ext' : 'law-mock-reg')}>ابدأ المحاكاة</button>
				<button class="go ghost2" onclick={() => onopen(ext ? 'law-ext' : 'law-reg')}>ملخص المراجعة الكامل</button>
			</section>
		{/if}
	</article>
</div>

<style>
	.court { position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column; background: var(--bg); animation: vin 420ms cubic-bezier(0.22, 1, 0.36, 1) both; }
	@keyframes vin { from { transform: translate3d(0, 24px, 0); opacity: 0; } }
	header { display: flex; align-items: center; gap: 10px; padding: calc(var(--safe-t) + 8px) 12px 8px; background: var(--glass); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); box-shadow: 0 0.5px 0 var(--sep); z-index: 1; }
	.x { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--fg); flex: none; }
	.ghost { visibility: hidden; }
	.t { flex: 1; display: grid; text-align: center; }
	.t b { font-size: 15px; }
	.t small { color: var(--fg2); font-size: 12px; }
	article { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 14px 16px calc(var(--safe-b) + 48px); font-size: 16px; line-height: 1.8; max-width: 720px; width: 100%; margin: 0 auto; -webkit-overflow-scrolling: touch; }
	.hero { padding: 16px; border-radius: 22px; background: linear-gradient(150deg, #2b2440, #17151f 70%); color: #fff; display: grid; gap: 12px; }
	.hero .who { flex: none; width: 84px; height: 84px; border-radius: 20px; background: rgba(255, 255, 255, 0.08); display: grid; place-items: end center; overflow: hidden; }
	.say b { font-size: 18px; }
	.say p { margin: 4px 0 0; color: rgba(255, 255, 255, 0.75); font-size: 14.5px; line-height: 1.7; }
	.top { display: flex; gap: 12px; align-items: center; }
	.clock { display: flex; justify-content: center; gap: 6px; }
	.clock span { display: grid; justify-items: center; min-width: 58px; padding: 6px 4px; border-radius: 12px; background: rgba(255, 255, 255, 0.08); }
	.clock b { font-size: 22px; font-variant-numeric: tabular-nums; }
	.clock i { font-style: normal; font-size: 11px; color: rgba(255, 255, 255, 0.6); }
	.fmt { margin: 0; font-size: 14px; color: rgba(255, 255, 255, 0.85); line-height: 1.7; }
	.tabs { display: flex; gap: 6px; overflow-x: auto; margin: 14px -16px 12px; padding: 0 16px; scrollbar-width: none; position: sticky; top: -14px; background: var(--bg); padding-block: 8px; z-index: 1; }
	.tabs button { flex: none; padding: 7px 14px; border-radius: 99px; background: var(--fill); font-size: 14px; font-weight: 600; color: var(--fg2); }
	.tabs .on { background: #af52de; color: #fff; }
	.card { background: var(--bg2); border-radius: 20px; padding: 14px 16px 8px; margin: 0 0 12px; box-shadow: 0 0 0 0.5px var(--sep); }
	.card.now { box-shadow: 0 0 0 2px #af52de; }
	.card.past { opacity: 0.6; }
	h2 { font-size: 17.5px; line-height: 1.5; margin: 0 0 8px; }
	h2 em { font-style: normal; font-size: 12px; margin-inline-start: 8px; padding: 2px 8px; border-radius: 99px; background: #af52de; color: #fff; vertical-align: middle; }
	h2 small { color: var(--fg2); font-weight: 500; font-size: 13px; }
	p { margin: 0 0 10px; }
	.li { padding-inline-start: 14px; position: relative; }
	.li::before { content: ''; position: absolute; inset-inline-start: 0; top: 0.8em; width: 6px; height: 6px; border-radius: 50%; background: #af52de; }
	.tk { display: flex; gap: 10px; align-items: flex-start; width: 100%; text-align: start; padding: 8px 0; border-top: 0.5px solid var(--sep); line-height: 1.6; }
	.tk:first-of-type { border-top: 0; }
	.ck { flex: none; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; box-shadow: inset 0 0 0 1.5px var(--fg3); color: transparent; transition: background 250ms, transform 300ms var(--bounce); }
	.tk.done .ck { background: var(--green); color: #fff; box-shadow: none; transform: scale(1.06); }
	.tk.done > span:last-child { color: var(--fg2); text-decoration: line-through; }
	.prog { position: relative; height: 30px; border-radius: 99px; background: var(--fill); overflow: hidden; margin: 0 0 12px; }
	.prog i { position: absolute; inset: 0 0 0 auto; background: color-mix(in srgb, #af52de 30%, transparent); transition: width 500ms var(--spring); }
	.prog span { position: relative; display: block; text-align: center; font-size: 13.5px; font-weight: 600; line-height: 30px; }
	.tip { font-size: 14.5px; color: var(--fg2); background: var(--fill2); border-radius: 14px; padding: 10px 12px; }
	.es { padding: 0; overflow: hidden; }
	.eh { display: flex; gap: 10px; align-items: center; width: 100%; padding: 12px 14px; text-align: start; }
	.eh b { flex: 1; font-size: 15.5px; line-height: 1.5; }
	.eh .n { flex: none; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: #af52de; color: #fff; font-size: 14px; font-weight: 700; }
	.eh i { font-style: normal; color: var(--fg3); font-size: 20px; transition: transform 300ms; }
	.open .eh i { transform: rotate(-90deg); }
	.eb { padding: 0 16px 10px; font-size: 15.5px; }
	.bk { margin: 14px 4px 8px; font-size: 14px; font-weight: 700; color: var(--fg2); }
	.bk.big { font-size: 17px; color: var(--fg); margin-top: 18px; }
	.bk small { font-weight: 500; font-size: 13px; color: var(--fg2); }
	.part { margin: 10px 4px 8px; font-size: 14px; font-weight: 700; color: var(--fg2); }
	.v { display: inline-block; padding: 3px 14px; border-radius: 99px; font-weight: 700; background: color-mix(in srgb, var(--green) 20%, transparent); }
	.v.no { background: rgba(255, 59, 48, 0.18); }
	.v.if { background: rgba(255, 159, 10, 0.24); }
	.src { font-size: 14px; color: var(--fg2); }
	.eb .num { display: flex; gap: 8px; }
	.num em { flex: none; font-style: normal; font-weight: 700; color: #af52de; }
	.more { margin: 12px 0; padding: 10px 14px; border-radius: 16px; background: var(--fill2); font-size: 15px; }
	.more > b { color: #8e3fb8; font-size: 14px; }
	.keys { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
	.keys span { font-size: 12.5px; font-weight: 600; padding: 3px 10px; border-radius: 99px; background: color-mix(in srgb, #af52de 15%, transparent); color: #8e3fb8; }
	.mock .go { display: block; width: 100%; padding: 13px; border-radius: 14px; background: var(--btn); color: var(--btn-ink); font-weight: 700; font-size: 16px; margin: 0 0 10px; }
	.mock .ghost2 { background: var(--fill); color: var(--fg); }
	:global(html[data-lite]) header { background: var(--bg); backdrop-filter: none; -webkit-backdrop-filter: none; }
</style>
