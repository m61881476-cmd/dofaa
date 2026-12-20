<!-- قارئ المراجعات: كلام ملفات مذاكِر معروض جوه التطبيق بخط الآيفون (نص بس، من غير HTML) -->
<script lang="ts">
	import type { Item, Subject } from '#lib/finals.ts';
	import { fileUrl as asset } from '#lib/url.ts';
	type Block = { h: string; big?: boolean } | { p: string } | { row: string[] };
	let { item, subject, onclose }: { item: Item; subject: Subject; onclose: () => void } = $props();
	let blocks = $state<Block[] | null>(null);
	type Sec = { h?: string; subs: string[]; items: Block[] };
	/* سطر رقم الصفحة اللي جاي من ملف الـ PDF (زي «مذاكِر · … ·3/12») مالوش لازمة هنا */
	const foot = /·\s*\d+\s*\/\s*\d+\s*$/;
	/* العناوين الكبيرة في الأول = غلاف، وكل عنوان بعد كده = كارت لوحده باللي تحته */
	const view = $derived.by(() => {
		if (!blocks) return null;
		const top: string[] = [];
		let i = 0;
		while (i < blocks.length && 'h' in blocks[i] && (blocks[i] as { big?: boolean }).big) { top.push((blocks[i] as { h: string }).h); i++; }
		const secs: Sec[] = [];
		let cur: Sec = { subs: [], items: [] };
		for (; i < blocks.length; i++) {
			const b = blocks[i];
			if ('p' in b && foot.test(b.p)) continue;
			if ('h' in b) {
				/* عنوان ورا عنوان من غير كلام بينهم = نفس الكارت (عشان مايطلعش كروت فاضية) */
				if (cur.h && !cur.items.length) { cur.subs.push(b.h); continue; }
				if (cur.h || cur.items.length) secs.push(cur);
				cur = { h: b.h, subs: [], items: [] };
			} else cur.items.push(b);
		}
		if (cur.h || cur.items.length) secs.push(cur);
		return { top, secs };
	});
	let prog = $state(0);
	const onscroll = (e: Event) => { const a = e.currentTarget as HTMLElement; prog = a.scrollTop / Math.max(1, a.scrollHeight - a.clientHeight); };
	let failed = $state(false);
	$effect(() => {
		fetch(asset(item.file)).then((r) => (r.ok ? r.json() : Promise.reject())).then((b) => (blocks = b), () => (failed = true));
		const k = (e: KeyboardEvent) => e.key === 'Escape' && onclose();
		addEventListener('keydown', k);
		return () => removeEventListener('keydown', k);
	});
</script>

<div class="reader" role="dialog" aria-label={item.title}>
	<header>
		<button class="x" onclick={onclose} aria-label="قفل">
			<svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
		</button>
		<div class="t"><b>{item.title}</b><small>{subject.emoji} {subject.short}</small></div>
		<span class="x ghost"></span>
		<i class="bar" style="transform: scaleX({prog})"></i>
	</header>
	<article {onscroll}>
		{#if failed}<p class="msg">مش قادر أفتحها دلوقتي، اتأكد من النت وجرّب تاني.</p>
		{:else if !view}<p class="msg"><i></i>بيفتح…</p>
		{:else}
			{#if view.top.length}
				<div class="cover"><small>{subject.emoji} {subject.short}</small><h1>{view.top[0]}</h1>{#each view.top.slice(1) as t (t)}<p>{t}</p>{/each}</div>
			{/if}
			{#each view.secs as s, n (n)}
				<section class="card" class:plain={!s.h}>
					{#if s.h}<h2>{s.h}</h2>{/if}
					{#each s.subs as t, k (k)}<h3>{t}</h3>{/each}
					{#each s.items as b, m (m)}
						{#if 'p' in b}<p>{b.p}</p>
						{:else if 'row' in b}<div class="row" style="--n:{b.row.length}">{#each b.row as c, j (j)}<span>{c}</span>{/each}</div>{/if}
					{/each}
				</section>
			{/each}
		{/if}
	</article>
</div>

<style>
	.reader { position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column; background: var(--bg); animation: vin 420ms cubic-bezier(0.22, 1, 0.36, 1) both; }
	@keyframes vin { from { transform: translate3d(0, 24px, 0); opacity: 0; } }
	header { position: relative; display: flex; align-items: center; gap: 10px; padding: calc(var(--safe-t) + 8px) 12px 8px; background: var(--glass); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); box-shadow: 0 0.5px 0 var(--sep); z-index: 1; }
	:global(html[data-lite]) header { background: var(--bg); backdrop-filter: none; -webkit-backdrop-filter: none; }
	.bar { position: absolute; inset: auto 0 -1px 0; height: 2px; background: var(--accent); transform-origin: right; transition: transform 120ms linear; }
	.x { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--fg); flex: none; }
	.ghost { visibility: hidden; }
	.t { flex: 1; display: grid; text-align: center; min-width: 0; }
	.t b { font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.t small { color: var(--fg2); font-size: 12px; }
	article { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 16px 16px calc(var(--safe-b, 0px) + 48px); font-family: var(--font); font-size: 17px; line-height: 1.85; max-width: 720px; width: 100%; margin: 0 auto; -webkit-overflow-scrolling: touch; }
	.cover { padding: 18px 4px 14px; }
	.cover small { color: var(--fg2); font-size: 13px; }
	.cover h1 { font-size: 30px; line-height: 1.3; font-weight: 700; margin: 4px 0 6px; letter-spacing: -0.2px; }
	.cover p { margin: 0; color: var(--fg2); font-size: 16px; }
	.card { background: var(--bg2); border-radius: 20px; padding: 14px 16px 6px; margin: 0 0 12px; box-shadow: 0 0 0 0.5px var(--sep); }
	.card.plain { background: none; box-shadow: none; padding: 0 4px; }
	h2 { font-size: 18px; line-height: 1.5; font-weight: 700; margin: 2px 0 8px; }
	h3 { font-size: 16px; line-height: 1.5; font-weight: 600; color: var(--fg2); margin: -2px 0 8px; }
	p { margin: 0 0 10px; white-space: pre-line; }
	.row { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 0.5px; background: var(--sep); border-radius: 12px; overflow: hidden; margin: 0 0 8px; font-size: 15px; line-height: 1.6; }
	.row span { background: var(--bg); padding: 9px 11px; }
	.row span:first-child { font-weight: 600; }
	.msg { display: grid; justify-items: center; gap: 10px; color: var(--fg2); margin-top: 30vh; }
	.msg i { width: 26px; height: 26px; border-radius: 50%; border: 3px solid var(--fill); border-top-color: var(--accent); animation: sp 800ms linear infinite; }
	@keyframes sp { to { transform: rotate(360deg); } }
</style>
