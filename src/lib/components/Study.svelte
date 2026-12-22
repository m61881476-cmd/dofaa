<!-- المذاكرة: العد التنازلي لأقرب امتحان، والمراجعات النهائية لكل مادة (منسوخة من مذاكِر زي ما هي)، وآخر الأخبار -->
<script lang="ts">
	import Character from './Character.svelte';
	import Viewer from './Viewer.svelte';
	import Reader from './Reader.svelte';
	import Quiz from './Quiz.svelte';
	import News from './News.svelte';
	import Essay from './Essay.svelte';
	import Plan from './Plan.svelte';
	import { now as clock, nowMs } from '#lib/clock.ts';
	import { app } from '#lib/app.svelte.ts';
	import { asset } from '$app/paths';
	import { SUBJECTS, nextExam, daysLeft, whenText, dateText, findItem, forTrack, type Item, type Subject } from '#lib/finals.ts';
	import { xp } from '#lib/xp.svelte.ts';

	const next = nextExam(clock());
	const left = next ? daysLeft(next.exam, clock()) : 0;
	let openId = $state<string | null>(next?.id ?? null);
	async function showNew() {
		const r = await fetch(asset('data/updates.json'), { cache: 'no-store' }).catch(() => null);
		const d = r?.ok ? await r.json() : { items: [] };
		app.whatsNew = (d.items ?? []).filter((u: { big?: unknown }) => !u.big).slice(0, 3);
	}
	let view = $state<{ s: Subject; i: Item } | null>(null);
	$effect(() => { app.viewing = !!view; return () => { app.viewing = false; }; });
	let now = $state(nowMs());
	$effect(() => { const t = setInterval(() => (now = nowMs()), 1000); return () => clearInterval(t); });

	const ms = $derived(next ? Math.max(0, new Date(next.exam).getTime() - now) : 0);
	const hh = $derived(Math.floor(ms / 3600_000) % 24), mm = $derived(Math.floor(ms / 60_000) % 60), ss = $derived(Math.floor(ms / 1000) % 60);
	const dd = $derived(Math.floor(ms / 86_400_000));
	const pad = (n: number) => String(n).padStart(2, '0');
	const cheer = $derived(
		left <= 0 ? ms <= 0 ? 'الامتحان شغال دلوقتي 🤍 ركّز في ورقتك.' : 'النهارده الامتحان. امشي على الخطوات دي وادخل وإنت هادي 💪'
			: left === 1 ? 'بكرة الامتحان! راجع المراجعة النهائية ونام بدري 🤍'
			: left <= 3 ? 'قربنا خالص 🔥 ركّز على المراجعة النهائية والامتحان المتوقع.'
			: 'لسه في وقت، بس نبدأ من دلوقتي 📚 حتة كل يوم.'
	);
	/* الحاجات اللي تخص شعبتك بس (الانتساب بيشوف نسخته، والانتظام نسخته) */
	const its = (s: Subject) => forTrack(s.items, app.track);
	const progress = (s: Subject) => { const l = its(s); return l.length ? l.filter((i) => xp.done.includes(i.id)).length / l.length : 0; };

	function go(s: Subject, i: Item) {
		xp.open(i.id, i.kind);
		view = { s, i };
	}
	/* «افتحه» من شيت الجديد بيفتح الحاجة على طول */
	$effect(() => { const id = app.openItem; if (!id) return; app.openItem = ''; const f = findItem(id); if (f) go(f.s, f.i); });
	const ICON: Record<Item['kind'], string> = { read: '📖', exam: '🎯', paper: '📝', quiz: '✅', essay: '✍️' };
</script>

<div class="page">
	<h1 class="rise">المذاكرة</h1>

	{#if next}
		<div class="hero rise" style="--i:1;--c:{next.color}">
			<div class="h-top">
				<span class="who"><Character who="wanas" size={54} mood="happy" /></span>
				<div>
					<small>أقرب امتحان · {dateText(next.exam)}</small>
					<b>{next.emoji} {next.name}</b>
					<span class="when">{whenText(left)}</span>
				</div>
			</div>
			<div class="clock" dir="ltr" aria-label="الوقت الفاضل">
				<span><b>{dd}</b><i>يوم</i></span><em>:</em>
				<span><b>{pad(hh)}</b><i>ساعة</i></span><em>:</em>
				<span><b>{pad(mm)}</b><i>دقيقة</i></span><em>:</em>
				<span><b class="tick">{pad(ss)}</b><i>ثانية</i></span>
			</div>
			<p class="cheer">{cheer}</p>
		</div>
	{/if}

	{#if next}<Plan subject={next} />{/if}

	<div class="h2row rise" style="--i:2">
		<h2>{next ? `امتحانك الجاي: ${next.short}` : 'المراجعات'}</h2>
		<button class="new" onclick={showNew}>✨ الجديد</button>
	</div>
	<div class="subjects">
		{#each SUBJECTS.filter((x) => !next || x.id === next.id) as s, k (s.id)}
			{@const p = progress(s)}
			{@const d = daysLeft(s.exam, clock())}
			<div class="subj rise" class:open={openId === s.id} style="--i:{k + 3};--c:{s.color}">
				<button class="s-head" onclick={() => (openId = openId === s.id ? null : s.id)} aria-expanded={openId === s.id}>
					<span class="ring" style="--p:{p}"><span>{s.emoji}</span></span>
					<span class="s-tx"><b>{s.name}</b><small>{dateText(s.exam)} · {d < 0 ? 'خلص ✓' : whenText(d)}{its(s).length ? ` · ${its(s).length} ${its(s).length > 2 ? 'حاجات' : 'حاجة'}` : ''}</small></span>
					<i class="chev">‹</i>
				</button>
				<div class="s-body"><div>
					{#if its(s).length}
						{#each its(s) as it (it.id)}
							<div class="item" class:done={xp.done.includes(it.id)}>
								<button class="go" onclick={() => go(s, it)}>
									<span class="k">{ICON[it.kind]}</span>
									<span class="tx"><b>{it.title}</b><small>{it.note}{xp.seen.includes(it.id) ? '' : ' · +' + (it.kind === 'exam' || it.kind === 'quiz' ? 15 : 10) + ' XP'}</small></span>
								</button>
								<button class="chk" onclick={() => xp.toggleDone(it.id, its(s).map((x) => x.id))} aria-label="خلصتها" aria-pressed={xp.done.includes(it.id)}>
									<svg viewBox="0 0 20 20" width="16" height="16"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
								</button>
							</div>
						{/each}
					{:else}
						<p class="soon">مراجعة {s.short} لسه بتتجهز، وأول ما تنزل هنا هقولك 🤍</p>
					{/if}
				</div></div>
			</div>
		{/each}
	</div>

	<News />
	<p class="foot">علّم ✓ على أي حاجة خلصتها عشان تاخد XP وتقفل المادة 🏅</p>
</div>

{#if view?.i.kind === 'essay'}<Essay item={view.i} subject={view.s} onclose={() => (view = null)} />
{:else if view && (view.i.kind === 'paper' || view.i.kind === 'quiz')}<Quiz item={view.i} subject={view.s} onclose={() => (view = null)} />
{:else if view?.i.kind === 'read'}<Reader item={view.i} subject={view.s} onclose={() => (view = null)} />
{:else if view}<Viewer item={view.i} subject={view.s} onclose={() => (view = null)} />{/if}

<style>
	.page { height: 100%; overflow-y: auto; padding: 4px 16px 24px; -webkit-overflow-scrolling: touch; }
	h1 { font-size: 30px; margin: 6px 4px 14px; }
	h2 { font-size: 20px; margin: 22px 4px 10px; display: flex; align-items: center; gap: 8px; }
	.h2row { display: flex; align-items: center; justify-content: space-between; margin: 22px 4px 10px; }
	.h2row h2 { margin: 0; }
	.new { font-size: 13.5px; font-weight: 600; padding: 6px 12px; border-radius: 99px; background: var(--fill); }
	.hero { position: relative; padding: 16px; border-radius: var(--r-lg); background: linear-gradient(150deg, color-mix(in srgb, var(--c) 22%, var(--bg2)), var(--bg2) 70%); box-shadow: 0 0 0 0.5px var(--sep), var(--shadow); overflow: hidden; }
	.h-top { display: flex; gap: 12px; align-items: center; }
	.who { width: 64px; height: 64px; border-radius: 18px; background: var(--bg); display: grid; place-items: end center; overflow: hidden; flex: none; box-shadow: 0 0 0 0.5px var(--sep); }
	.h-top small { display: block; color: var(--fg2); font-size: 13px; }
	.h-top b { display: block; font-size: 19px; }
	.when { display: inline-block; margin-top: 4px; padding: 2px 10px; border-radius: 99px; background: var(--c); color: #fff; font-size: 13px; font-weight: 600; }
	.clock { display: flex; justify-content: center; align-items: flex-start; gap: 6px; margin: 16px 0 8px; }
	.clock span { display: grid; justify-items: center; min-width: 58px; padding: 8px 4px; border-radius: 14px; background: var(--bg); box-shadow: 0 0 0 0.5px var(--sep); }
	.clock b { font-size: 26px; font-variant-numeric: tabular-nums; line-height: 1.1; }
	.clock .tick { animation: tk 1s var(--bounce) infinite; }
	@keyframes tk { 0% { transform: scale(1.12); } 30%, 100% { transform: scale(1); } }
	.clock i { font-style: normal; font-size: 11px; color: var(--fg2); }
	.clock em { font-style: normal; font-size: 22px; color: var(--fg3); padding-top: 12px; }
	.cheer { margin: 8px 2px 0; font-size: 14.5px; color: var(--fg2); text-align: center; }
	.subjects { display: grid; gap: 10px; }
	.subj { border-radius: var(--r-lg); background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); overflow: hidden; }
	.s-head { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; text-align: start; }
	.ring { --p: 0; width: 46px; height: 46px; border-radius: 50%; flex: none; display: grid; place-items: center; background: conic-gradient(var(--c) calc(var(--p) * 360deg), var(--fill) 0); transition: background 600ms; }
	.ring span { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: var(--bg2); font-size: 19px; }
	.s-tx { flex: 1; display: grid; }
	.s-tx b { font-size: 16.5px; }
	.s-tx small { color: var(--fg2); font-size: 13px; }
	.chev { font-style: normal; font-size: 22px; color: var(--fg3); transition: transform 500ms var(--spring); }
	.open .chev { transform: rotate(-90deg); }
	.s-body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 520ms var(--spring); }
	.open .s-body { grid-template-rows: 1fr; }
	.s-body > div { overflow: hidden; }
	.item { display: flex; align-items: center; gap: 6px; margin: 0 10px; border-top: 0.5px solid var(--sep); }
	.item:last-child { margin-bottom: 6px; }
	.go { flex: 1; display: flex; align-items: center; gap: 10px; padding: 11px 4px; text-align: start; transition: transform 300ms var(--snap); }
	.go:active { transform: scale(0.98); }
	.k { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 16%, transparent); font-size: 17px; flex: none; }
	.tx { display: grid; }
	.tx b { font-weight: 600; font-size: 15px; }
	.tx small { color: var(--fg2); font-size: 12.5px; }
	.chk { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; color: transparent; box-shadow: inset 0 0 0 1.6px var(--fg3); transition: background 300ms, color 300ms, transform 500ms var(--bounce), box-shadow 300ms; flex: none; }
	.done .chk { background: var(--green); color: #fff; box-shadow: none; transform: scale(1.08); }
	.done .tx b { color: var(--fg2); }
	.soon { margin: 0 14px 14px; color: var(--fg2); font-size: 14px; }
	.foot { text-align: center; color: var(--fg3); font-size: 12.5px; margin-top: 18px; }
</style>
