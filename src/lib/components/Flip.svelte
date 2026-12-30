<!-- ورقة القوانين (برشام): كروت، تدوس على اسم القانون فالكارت يتقلب ويوريك القانون -->
<script lang="ts">
	import type { Item, Subject } from '#lib/finals.ts';
	import { fileUrl as asset } from '#lib/url.ts';
	import { app } from '#lib/app.svelte.ts';
	type Card = { id: number; c: number; t: string; f: string[]; n: string; tr: 'both' | 'reg' | 'ext'; hot: boolean };
	let { item, subject, onclose }: { item: Item; subject: Subject; onclose: () => void } = $props();
	let data = $state<{ ch: Record<string, string>; cards: Card[] } | null>(null);
	let failed = $state(false);
	let tr = $state<'reg' | 'ext'>(app.track === 'ext' ? 'ext' : 'reg');
	let ch = $state(0);
	let order = $state<number[] | null>(null);
	let open = $state<Record<number, boolean>>({});
	const list = $derived.by(() => {
		if (!data) return [];
		let l = data.cards.filter((x) => (x.tr === 'both' || x.tr === tr) && (!ch || x.c === ch));
		if (order) { const pos = new Map(order.map((id, i) => [id, i])); l = [...l].sort((a, b) => (pos.get(a.id) ?? 0) - (pos.get(b.id) ?? 0)); }
		return l;
	});
	const seen = $derived(list.filter((x) => open[x.id]).length);
	const ar = /[\u0600-\u06FF]/;
	function shuffle() {
		if (!data) return;
		const ids = data.cards.map((x) => x.id);
		for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
		order = ids; open = {};
	}
	const all = (v: boolean) => { const o: Record<number, boolean> = {}; if (v) for (const x of list) o[x.id] = true; open = o; };
	$effect(() => {
		fetch(asset(item.file)).then((r) => (r.ok ? r.json() : Promise.reject())).then((b) => (data = b), () => (failed = true));
		const k = (e: KeyboardEvent) => e.key === 'Escape' && onclose();
		addEventListener('keydown', k);
		return () => removeEventListener('keydown', k);
	});
</script>

<div class="flip" role="dialog" aria-label={item.title}>
	<header>
		<button class="x" onclick={onclose} aria-label="قفل">
			<svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
		</button>
		<div class="t"><b>{item.title}</b><small>{subject.emoji} {subject.short}{data ? ` · قلبت ${seen} من ${list.length}` : ''}</small></div>
		<span class="x ghost"></span>
	</header>
	<div class="body">
		{#if failed}<p class="msg">مش قادر أفتحها دلوقتي، اتأكد من النت وجرّب تاني.</p>
		{:else if !data}<p class="msg"><i></i>بيفتح…</p>
		{:else}
			<div class="seg" role="tablist">
				<button role="tab" aria-selected={tr === 'reg'} class:on={tr === 'reg'} onclick={() => { tr = 'reg'; open = {}; }}>انتظام · د. همت</button>
				<button role="tab" aria-selected={tr === 'ext'} class:on={tr === 'ext'} onclick={() => { tr = 'ext'; open = {}; }}>انتساب · د. أمل</button>
			</div>
			<div class="chips">
				<button class:on={!ch} onclick={() => (ch = 0)}>الكل</button>
				{#each Object.keys(data.ch) as k (k)}<button class:on={ch === +k} onclick={() => (ch = +k)}>الباب {k}</button>{/each}
			</div>
			<div class="tools">
				<button onclick={shuffle}>🔀 اخلط</button>
				<button onclick={() => all(false)}>↺ اقفل الكل</button>
				<button onclick={() => all(true)}>👁 افتح الكل</button>
			</div>
			<p class="hint">دوس على اسم القانون يتقلب ويوريك القانون، ودوس تاني يرجع. حاول تفتكره قبل ما تقلب 😉</p>
			<div class="grid">
				{#each list as x (x.id)}
					<button class="card" class:open={open[x.id]} onclick={() => (open = { ...open, [x.id]: !open[x.id] })} aria-label={x.t}>
						<span class="in">
							<span class="face front">
								<small>{data.ch[x.c]}</small>
								<b>{x.t}</b>
								<span class="tags">{#if x.hot}<em class="hot">مهم جدًا</em>{/if}{#if x.tr !== 'both'}<em>{x.tr === 'ext' ? 'انتساب بس' : 'انتظام بس'}</em>{/if}</span>
								<span class="tap">دوس تشوف القانون ↻</span>
							</span>
							<span class="face back">
								<small>{x.t}</small>
								{#each x.f as l, i (i)}<span class="law" dir={ar.test(l) ? 'rtl' : 'ltr'}>{l}</span>{/each}
								{#if x.n}<span class="note">{x.n}</span>{/if}
							</span>
						</span>
					</button>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.flip { position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column; background: var(--bg); animation: vin 420ms cubic-bezier(0.22, 1, 0.36, 1) both; }
	@keyframes vin { from { transform: translate3d(0, 24px, 0); opacity: 0; } }
	header { display: flex; align-items: center; gap: 10px; padding: calc(var(--safe-t) + 8px) 12px 8px; background: var(--glass); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); box-shadow: 0 0.5px 0 var(--sep); z-index: 1; }
	:global(html[data-lite]) header { background: var(--bg); backdrop-filter: none; -webkit-backdrop-filter: none; }
	.x { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--fg); flex: none; }
	.ghost { visibility: hidden; }
	.t { flex: 1; display: grid; text-align: center; min-width: 0; }
	.t b { font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.t small { color: var(--fg2); font-size: 12px; }
	.body { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 14px 16px calc(var(--safe-b, 0px) + 48px); font-family: var(--font); max-width: 820px; width: 100%; margin: 0 auto; -webkit-overflow-scrolling: touch; }
	.seg { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; padding: 2px; border-radius: 12px; background: var(--fill); margin-bottom: 10px; }
	.seg button { padding: 8px 6px; border-radius: 10px; font-size: 14px; font-weight: 600; color: var(--fg2); }
	.seg button.on { background: var(--bg); color: var(--fg); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12); }
	.chips { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 8px; scrollbar-width: none; }
	.chips button { flex: none; padding: 6px 12px; border-radius: 999px; background: var(--fill); font-size: 13px; color: var(--fg); }
	.chips button.on { background: var(--accent); color: #fff; }
	.tools { display: flex; gap: 8px; margin-bottom: 6px; }
	.tools button { flex: 1; padding: 8px 4px; border-radius: 12px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); font-size: 13px; color: var(--fg); }
	.hint { color: var(--fg2); font-size: 13px; margin: 6px 2px 12px; line-height: 1.6; }
	.grid { display: grid; grid-template-columns: 1fr; gap: 12px; }
	@media (min-width: 640px) { .grid { grid-template-columns: 1fr 1fr; } }
	.card { perspective: 1000px; min-height: 168px; text-align: start; display: block; width: 100%; }
	.in { position: relative; display: grid; width: 100%; min-height: 168px; transition: transform 560ms cubic-bezier(0.22, 1, 0.36, 1); transform-style: preserve-3d; }
	.card.open .in { transform: rotateY(180deg); }
	.face { grid-area: 1 / 1; display: flex; flex-direction: column; gap: 6px; padding: 14px 16px; border-radius: 20px; backface-visibility: hidden; -webkit-backface-visibility: hidden; box-shadow: 0 0 0 0.5px var(--sep); overflow: hidden; }
	.front { background: var(--bg2); justify-content: center; }
	.front small { color: var(--fg2); font-size: 12px; }
	.front b { font-size: 19px; line-height: 1.45; }
	.tags { display: flex; gap: 6px; flex-wrap: wrap; }
	.tags em { font-style: normal; font-size: 11.5px; padding: 2px 8px; border-radius: 999px; background: var(--fill); color: var(--fg2); }
	.tags em.hot { background: #ffd60a; color: #1c1c1e; font-weight: 600; }
	.tap { margin-top: auto; color: var(--accent); font-size: 13px; font-weight: 600; }
	.back { background: var(--accent); color: #fff; transform: rotateY(180deg); justify-content: center; }
	.back small { opacity: 0.85; font-size: 12px; }
	.law { font-size: 17px; line-height: 1.55; font-weight: 600; unicode-bidi: plaintext; text-align: center; }
	.note { margin-top: 4px; font-size: 13px; line-height: 1.55; opacity: 0.92; text-align: center; }
	.msg { display: grid; justify-items: center; gap: 10px; color: var(--fg2); margin-top: 30vh; }
	.msg i { width: 26px; height: 26px; border-radius: 50%; border: 3px solid var(--fill); border-top-color: var(--accent); animation: sp 800ms linear infinite; }
	@keyframes sp { to { transform: rotate(360deg); } }
	@media (prefers-reduced-motion: reduce) { .in { transition: none; } }
</style>
