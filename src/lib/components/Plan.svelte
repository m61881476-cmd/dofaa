<!-- خطتك: الخطوات اللي عليك النهارده، والأيام الجاية تحتها. كل خطوة بتفتح حاجة موجودة، والعلامة بتتحط لما تخلصها -->
<script lang="ts">
	import type { Subject } from '#lib/finals.ts';
	import { planDays, type Task } from '#lib/plan.ts';
	import { app } from '#lib/app.svelte.ts';
	import { xp } from '#lib/xp.svelte.ts';
	import { load, save } from '#lib/store.ts';
	import { now } from '#lib/clock.ts';
	import { shareWa } from '#lib/share.ts';
	let { subject }: { subject: Subject } = $props();
	const days = $derived(planDays(subject, app.track, now()));
	let ticks = $state<string[]>(load('planDone', []));
	/* يوم الامتحان الخطوات هي نفس الحاجات اللي بتخلص لوحدها. في الخطة الطويلة العلامة بإيدك */
	const isDone = (t: Task) => ticks.includes(t.id) || (days.length === 1 && !!t.item && xp.done.includes(t.item));
	const all = $derived(days.flatMap((d) => d.tasks)), n = $derived(all.filter(isDone).length);
	let more = $state(false);
	function tick(t: Task) { ticks = ticks.includes(t.id) ? ticks.filter((x) => x !== t.id) : [...ticks, t.id]; save('planDone', ticks); }
	function open(t: Task) { if (t.item) app.openItem = t.item; else if (t.ask) { app.tab = 'chat'; app.ask = t.ask; } }
</script>

{#if days.length}
	<section class="plan rise" style="--i:2;--c:{subject.color}">
		<div class="ph"><h2>خطتك</h2><span>{n === all.length ? 'قفلتها كلها 🔥' : n ? `قفلت ${n} من ${all.length}` : `${all.length} خطوات`}</span></div>
		{#each more ? days : days.slice(0, 1) as d (d.date + d.t)}
			<p class="day">{d.t}{#if !d.today && d.t !== d.date}<small> · {d.date}</small>{/if}</p>
			<ol>
				{#each d.tasks as t (t.id)}
					<li class:done={isDone(t)}>
						<button class="ck" onclick={() => tick(t)} aria-label="خلصت {t.t}" aria-pressed={isDone(t)}><svg viewBox="0 0 20 20" width="14" height="14"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg></button>
						<button class="go" onclick={() => open(t)}><b>{t.t}</b><small>{t.d}</small></button>
						<i>‹</i>
					</li>
				{/each}
			</ol>
		{/each}
		<div class="pf">
			{#if days.length > 1}<button onclick={() => (more = !more)}>{more ? 'اعرض النهارده بس' : `باقي الأيام (${days.length - 1})`}</button>{/if}
			<button onclick={() => shareWa('plan', app.track, now())}>💬 ابعتها على واتساب</button>
		</div>
	</section>
{/if}

<style>
	.plan { margin: 14px 0 6px; padding: 16px; border-radius: 22px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); }
	.ph { display: flex; align-items: baseline; justify-content: space-between; }
	h2 { margin: 0; font-size: 19px; }
	.ph span { font-size: 13px; font-weight: 600; color: var(--fg2); }
	.day { margin: 12px 0 4px; font-size: 14px; font-weight: 600; color: var(--c); }
	.day small { color: var(--fg2); font-weight: 500; }
	ol { list-style: none; margin: 0; padding: 0; }
	li { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-top: 0.5px solid var(--sep); }
	li:first-child { border-top: 0; }
	.ck { flex: none; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; box-shadow: inset 0 0 0 1.5px var(--fg3); color: transparent; transition: background 250ms, transform 250ms var(--snap); }
	.ck:active { transform: scale(0.88); }
	.done .ck { background: #34c759; box-shadow: none; color: #fff; }
	.go { flex: 1; display: grid; gap: 2px; text-align: start; min-width: 0; }
	.go b { font-size: 16px; font-weight: 600; line-height: 1.5; }
	.go small { font-size: 13.5px; line-height: 1.6; color: var(--fg2); }
	.done .go b { color: var(--fg2); }
	li i { font-style: normal; color: var(--fg3); font-size: 20px; }
	.pf { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
	.pf button { padding: 9px 14px; border-radius: 99px; background: var(--fill2); font-size: 14px; font-weight: 600; }
	.pf button:active { opacity: 0.7; }
</style>
