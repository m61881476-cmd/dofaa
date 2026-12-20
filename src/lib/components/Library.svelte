<!-- المكتبة: كل اللي نزل في شبكة كروت (غلاف بلون المادة + نوعه)، وتابات مقترحة / المفضلة / الكل، ونجمة تحفظها عندك -->
<script lang="ts">
	import { asset } from '$app/paths';
	import { ALL, suggest, recent, kindLabel, badge, type Entry } from '#lib/library.ts';
	import { SUBJECTS } from '#lib/finals.ts';
	import { load, save } from '#lib/store.ts';
	import { xp } from '#lib/xp.svelte.ts';
	import { app } from '#lib/app.svelte.ts';

	let { onopen }: { onopen: (e: Entry) => void } = $props();
	type Tab = 'sug' | 'fav' | 'all';
	let tab = $state<Tab>('sug');
	let subj = $state('');
	let favs = $state<string[]>(load('favs', []));
	let news = $state<string[]>([]);
	let ups = $state<{ id: string; date: string; title: string; body: string; item?: string }[]>([]);
	$effect(() => {
		fetch(asset('data/updates.json'), { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { items: [] })).then((d) => { ups = d.items ?? []; news = recent(ups); }).catch(() => {});
	});
	const star = (id: string) => { favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id]; save('favs', favs); };
	const list = $derived(
		tab === 'sug' ? suggest(xp.done, news)
			: tab === 'fav' ? ALL.filter((e) => favs.includes(e.i.id))
			: ALL.filter((e) => !subj || e.s.id === subj)
	);
	const TABS: [Tab, string][] = [['sug', 'مقترحة'], ['fav', 'المفضلة'], ['all', 'الكل']];
</script>

<section class="lib">
	<div class="top">
		<h2>المكتبة <span class="n">{ALL.length}</span></h2>
		{#if ups.length}<button class="new" onclick={() => (app.whatsNew = ups.slice(0, 3))}>✨ الجديد</button>{/if}
	</div>
	<div class="seg" role="tablist">
		{#each TABS as [k, t] (k)}
			<button role="tab" aria-selected={tab === k} class:on={tab === k} onclick={() => (tab = k)}>{t}{#if k === 'fav' && favs.length}<i>{favs.length}</i>{/if}</button>
		{/each}
		<span class="pill" style="--x:{TABS.findIndex(([k]) => k === tab)}"></span>
	</div>
	{#if tab === 'all'}
		<div class="chips">
			<button class:on={!subj} onclick={() => (subj = '')}>كل المواد</button>
			{#each SUBJECTS.filter((s) => s.items.length) as s (s.id)}<button class:on={subj === s.id} style="--c:{s.color}" onclick={() => (subj = s.id)}>{s.emoji} {s.short}</button>{/each}
		</div>
	{/if}

	{#if list.length}
		<div class="grid">
			{#key tab + subj}
				{#each list as e, k (e.i.id)}
					{@const done = xp.done.includes(e.i.id)}
					<div class="card pop" style="--i:{Math.min(k, 8)};--c:{e.s.color}">
						<button class="open" onclick={() => onopen(e)} aria-label={e.i.title}>
							<span class="cover">
								<span class="glow"></span>
								<span class="doc">
									<span class="fold"></span>
									{#if e.i.kind === 'read'}
										<span class="lines"><i></i><i></i><i></i><i class="s"></i></span>
									{:else}
										<span class="ticks"><i><b>✓</b></i><i><b>✕</b></i><i><b>✓</b></i></span>
									{/if}
									<span class="tag">{badge(e.i.kind)}</span>
								</span>
								<span class="emo">{e.s.emoji}</span>
								{#if news.includes(e.i.id)}<span class="nw">جديد</span>{/if}
								{#if done}<span class="ok">✓</span>{/if}
							</span>
							<span class="meta"><b>{e.i.title}</b><small>{kindLabel(e.i.kind)} · {e.s.short}</small></span>
						</button>
						<button class="fav" class:on={favs.includes(e.i.id)} onclick={() => star(e.i.id)} aria-label="المفضلة" aria-pressed={favs.includes(e.i.id)}>
							<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3.6l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z" fill="currentColor" /></svg>
						</button>
					</div>
				{/each}
			{/key}
		</div>
	{:else}
		<p class="empty">{tab === 'fav' ? 'دوس ★ على أي كارت عشان يتحفظ هنا 🤍' : 'مفيش حاجة هنا لسه'}</p>
	{/if}
</section>

<style>
	.lib { margin-top: 22px; }
	.top { display: flex; align-items: center; justify-content: space-between; margin: 0 4px 10px; }
	h2 { font-size: 20px; margin: 0; display: flex; align-items: center; gap: 8px; }
	.n { font-size: 12px; font-weight: 600; color: var(--fg2); padding: 2px 8px; border-radius: 99px; background: var(--fill); }
	.new { font-size: 13.5px; font-weight: 600; padding: 6px 12px; border-radius: 99px; background: var(--fill); transition: transform 300ms var(--snap); }
	.new:active { transform: scale(0.94); }
	.seg { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); padding: 3px; border-radius: 12px; background: var(--fill); }
	.seg button { position: relative; z-index: 1; padding: 7px 0; font-size: 14px; font-weight: 600; color: var(--fg2); transition: color 300ms; }
	.seg button.on { color: var(--fg); }
	.seg i { font-style: normal; font-size: 11px; margin-inline-start: 5px; padding: 0 6px; border-radius: 99px; background: var(--orange); color: #fff; }
	.pill { position: absolute; top: 3px; bottom: 3px; inset-inline-start: 3px; width: calc((100% - 6px) / 3); border-radius: 9px; background: var(--bg2); box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12); translate: calc(var(--x) * -100%) 0; transition: translate 500ms var(--spring); }
	:global([dir='ltr']) .pill { translate: calc(var(--x) * 100%) 0; }
	.chips { display: flex; gap: 6px; overflow-x: auto; margin: 10px -16px 0; padding: 0 16px 2px; scrollbar-width: none; }
	.chips button { flex: none; padding: 6px 12px; border-radius: 99px; font-size: 13px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); }
	.chips button.on { background: var(--btn); color: var(--btn-ink); box-shadow: none; }
	.chips button.on[style] { background: var(--c); color: #fff; }
	.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 12px; }
	.card { position: relative; }
	.open { display: grid; gap: 8px; width: 100%; text-align: start; transition: transform 300ms var(--snap); }
	.open:active { transform: scale(0.96); }
	.cover { position: relative; aspect-ratio: 1 / 0.86; border-radius: 18px; overflow: hidden; display: grid; place-items: center; background: linear-gradient(160deg, color-mix(in srgb, var(--c) 30%, var(--bg2)), color-mix(in srgb, var(--c) 8%, var(--bg2))); box-shadow: 0 0 0 0.5px var(--sep), var(--shadow); }
	.glow { position: absolute; inset: auto -20% -45% -20%; height: 80%; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--c) 55%, transparent), transparent); filter: blur(6px); }
	.doc { position: relative; width: 46%; aspect-ratio: 0.78; border-radius: 6px 14px 6px 6px; background: #fff; box-shadow: 0 10px 22px -10px rgba(0, 0, 0, 0.45), 0 0 0 0.5px rgba(0, 0, 0, 0.06); display: grid; align-content: center; justify-items: center; gap: 6px; padding: 14% 10% 10%; rotate: -4deg; transition: rotate 500ms var(--bounce), translate 500ms var(--bounce); }
	.open:hover .doc, .open:focus-visible .doc { rotate: 0deg; translate: 0 -3px; }
	.fold { position: absolute; top: 0; inset-inline-end: 0; width: 22%; aspect-ratio: 1; border-radius: 0 12px 0 6px; background: linear-gradient(225deg, transparent 50%, color-mix(in srgb, var(--c) 40%, #ddd) 50%); }
	.lines, .ticks { display: grid; gap: 5px; width: 100%; }
	.lines i { display: block; height: 4px; border-radius: 3px; background: #d9d9de; }
	.lines i.s { width: 60%; }
	.ticks i { display: flex; align-items: center; gap: 4px; }
	.ticks i::after { content: ''; flex: 1; height: 4px; border-radius: 3px; background: #d9d9de; }
	.ticks b { width: 11px; height: 11px; border-radius: 50%; display: grid; place-items: center; font-size: 7px; color: #fff; background: var(--green); }
	.ticks i:nth-child(2) b { background: var(--red); }
	.tag { margin-top: 2px; padding: 1px 7px; border-radius: 5px; font-size: 10px; font-weight: 700; color: #fff; background: var(--c); }
	.emo { position: absolute; bottom: 8px; inset-inline-start: 10px; font-size: 18px; filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2)); }
	.nw { position: absolute; top: 9px; inset-inline-start: 9px; padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 700; color: #fff; background: var(--red); animation: pulse 2.2s ease-in-out infinite; }
	@keyframes pulse { 50% { box-shadow: 0 0 0 5px color-mix(in srgb, var(--red) 25%, transparent); } }
	.ok { position: absolute; bottom: 8px; inset-inline-end: 10px; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; color: #fff; background: var(--green); }
	.meta { display: grid; gap: 1px; padding: 0 2px; }
	.meta b { font-size: 14px; font-weight: 600; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
	.meta small { color: var(--fg2); font-size: 12px; }
	.fav { position: absolute; top: 8px; inset-inline-end: 8px; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; color: rgba(255, 255, 255, 0.95); background: rgba(0, 0, 0, 0.22); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); transition: transform 500ms var(--bounce), color 300ms; }
	.fav.on { color: var(--yellow); transform: scale(1.12); }
	.fav:active { transform: scale(0.85); }
	.empty { text-align: center; color: var(--fg2); font-size: 14px; padding: 22px 0 8px; }
</style>
