<!-- بروفايلك: المستوى والـ XP والستريك والبادجات (كله على موبايلك) -->
<script lang="ts">
	import Sheet from './Sheet.svelte';
	import Character from './Character.svelte';
	import { xp, levelOf, LEVELS, BADGES, type BadgeId } from '#lib/xp.svelte.ts';
	import { lectures } from '#lib/lectures.svelte.ts';
	import { app } from '#lib/app.svelte.ts';
	import { firstName } from '#lib/store.ts';
	let { open = $bindable(false) }: { open?: boolean } = $props();
	const lv = $derived(levelOf(xp.xp));
	let pick = $state<BadgeId | null>(null);
</script>

<Sheet bind:open title="بروفايلك">
	<div class="card">
		<span class="av"><Character who="wanas" size={64} mood="happy" /></span>
		<div class="who">
			<b>{firstName(app.name) || 'إنت'}</b>
			<span class="lv">{lv.cur.emoji} {lv.cur.name}</span>
		</div>
		<div class="xp"><b>{xp.xp}</b><small>XP</small></div>
	</div>
	<div class="bar"><i style="width:{Math.round(lv.pct * 100)}%"></i></div>
	<p class="next">{lv.next ? `فاضل ${lv.next.min - xp.xp} XP وتبقى ${lv.next.emoji} ${lv.next.name}` : 'وصلت لآخر مستوى 👑 إنت أسطورة الدفعة'}</p>

	<div class="stats">
		<div><b>🔥 {xp.liveStreak}</b><small>أيام ورا بعض</small></div>
		<div><b>✅ {xp.done.length}</b><small>مراجعات خلصتها</small></div>
		<div><b>🎙️ {lectures.list.length}</b><small>محاضرات</small></div>
	</div>

	<h3>البادجات <small>{xp.badges.length}/{Object.keys(BADGES).length}</small></h3>
	<div class="badges">
		{#each Object.entries(BADGES) as [id, b]}
			{@const has = xp.badges.includes(id as BadgeId)}
			<button class="bd" class:has onclick={() => (pick = pick === id ? null : (id as BadgeId))} aria-label={b.t}>
				<span class="px">{has ? b.e : '🔒'}</span><small>{b.t}</small>
			</button>
		{/each}
	</div>
	{#if pick}<p class="desc pop">{BADGES[pick].e} {BADGES[pick].d}{xp.badges.includes(pick) ? ' ✓' : ' (لسه)'}</p>{/if}

	<h3>المستويات</h3>
	<div class="levels">
		{#each LEVELS as l, k}<span class:on={k <= lv.i}>{l.emoji} {l.name}</span>{/each}
	</div>
</Sheet>

<style>
	.card { display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: var(--r-lg); background: linear-gradient(140deg, color-mix(in srgb, #F2B694 30%, var(--bg2)), var(--bg2)); box-shadow: 0 0 0 0.5px var(--sep); }
	.av { width: 70px; height: 70px; border-radius: 20px; background: var(--bg); display: grid; place-items: end center; overflow: hidden; }
	.who { flex: 1; display: grid; gap: 4px; }
	.who b { font-size: 20px; }
	.lv { justify-self: start; padding: 2px 10px; border-radius: 99px; background: var(--bg); font-size: 13px; font-weight: 600; }
	.xp { display: grid; justify-items: center; }
	.xp b { font-size: 26px; color: var(--green); }
	.xp small { color: var(--fg2); font-size: 12px; }
	.bar { height: 10px; margin: 14px 2px 6px; border-radius: 99px; background: var(--fill); overflow: hidden; }
	.bar i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #F2B694, #E8946C); transition: width 900ms var(--spring); }
	.next { margin: 0 2px 14px; color: var(--fg2); font-size: 13.5px; }
	.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
	.stats div { display: grid; justify-items: center; padding: 12px 6px; border-radius: var(--r); background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); }
	.stats b { font-size: 18px; }
	.stats small { color: var(--fg2); font-size: 12px; }
	h3 { margin: 18px 2px 10px; font-size: 17px; display: flex; justify-content: space-between; }
	h3 small { color: var(--fg2); font-weight: 500; }
	.badges { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
	.bd { display: grid; justify-items: center; gap: 4px; }
	/* بادج بكسل: إطار مربع بحواف مكسرة */
	.px { width: 52px; height: 52px; display: grid; place-items: center; font-size: 24px; background: var(--fill2); clip-path: polygon(0 6px, 6px 6px, 6px 0, calc(100% - 6px) 0, calc(100% - 6px) 6px, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 6px calc(100% - 6px), 0 calc(100% - 6px)); filter: grayscale(1); opacity: 0.55; transition: transform 500ms var(--bounce); }
	.has .px { background: color-mix(in srgb, #F2B694 45%, var(--bg2)); filter: none; opacity: 1; }
	.bd:active .px { transform: scale(0.9); }
	.bd small { font-size: 10.5px; color: var(--fg2); text-align: center; line-height: 1.3; }
	.desc { margin: 10px 2px 0; padding: 10px 12px; border-radius: var(--r); background: var(--bg2); font-size: 14px; }
	.levels { display: flex; flex-wrap: wrap; gap: 6px; }
	.levels span { padding: 5px 10px; border-radius: 99px; background: var(--fill2); color: var(--fg3); font-size: 13px; }
	.levels span.on { background: var(--fill); color: var(--fg); font-weight: 600; }
</style>
