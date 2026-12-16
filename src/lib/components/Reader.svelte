<!-- قارئ المراجعات: كلام ملفات مذاكِر معروض جوه التطبيق بخط الآيفون (نص بس، من غير HTML) -->
<script lang="ts">
	import type { Item, Subject } from '#lib/finals.ts';
	import { fileUrl as asset } from '#lib/url.ts';
	type Block = { h: string; big?: boolean } | { p: string } | { row: string[] };
	let { item, subject, onclose }: { item: Item; subject: Subject; onclose: () => void } = $props();
	let blocks = $state<Block[] | null>(null);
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
	</header>
	<article>
		{#if failed}<p class="msg">مش قادر أفتحها دلوقتي، اتأكد من النت وجرّب تاني.</p>
		{:else if !blocks}<p class="msg"><i></i>بيفتح…</p>
		{:else}
			{#each blocks as b, n (n)}
				{#if 'h' in b}<h3 class:big={b.big}>{b.h}</h3>
				{:else if 'p' in b}<p>{b.p}</p>
				{:else}<div class="row" style="--n:{b.row.length}">{#each b.row as c, m (m)}<span>{c}</span>{/each}</div>{/if}
			{/each}
		{/if}
	</article>
</div>

<style>
	.reader { position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column; background: var(--bg); animation: vin var(--spring-d) var(--spring) both; }
	@keyframes vin { from { transform: translateY(100%); } }
	header { display: flex; align-items: center; gap: 10px; padding: calc(var(--safe-t) + 8px) 12px 8px; border-bottom: 0.5px solid var(--sep); background: var(--glass); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }
	.x { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--fg); flex: none; }
	.ghost { visibility: hidden; }
	.t { flex: 1; display: grid; text-align: center; }
	.t small { color: var(--fg2); font-size: 12px; }
	article { flex: 1; overflow-y: auto; padding: 18px 18px calc(var(--safe-b, 0px) + 40px); font-family: var(--font); font-size: 17px; line-height: 1.75; max-width: 720px; width: 100%; margin: 0 auto; box-sizing: border-box; -webkit-overflow-scrolling: touch; }
	h3 { font-size: 19px; font-weight: 700; margin: 22px 0 8px; }
	h3.big { font-size: 26px; margin-top: 6px; }
	p { margin: 0 0 12px; white-space: pre-line; }
	.row { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 1px; background: var(--sep); border-radius: 12px; overflow: hidden; margin: 0 0 6px; font-size: 15px; }
	.row span { background: var(--bg2); padding: 10px 12px; }
	.row span:first-child { font-weight: 600; }
	.msg { display: grid; justify-items: center; gap: 10px; color: var(--fg2); margin-top: 30vh; }
	.msg i { width: 26px; height: 26px; border-radius: 50%; border: 3px solid var(--fill); border-top-color: var(--accent); animation: sp 800ms linear infinite; }
	@keyframes sp { to { transform: rotate(360deg); } }
</style>
