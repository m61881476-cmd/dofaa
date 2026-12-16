<!-- عارض ملء الشاشة للامتحانات التفاعلية والفيديوهات (زي ما هي من مذاكِر) -->
<script lang="ts">
	import type { Item, Subject } from '#lib/finals.ts';
	import { fileUrl as asset } from '#lib/url.ts';
	let { item, subject, onclose }: { item: Item; subject: Subject; onclose: () => void } = $props();
	let loaded = $state(false);
	$effect(() => {
		const k = (e: KeyboardEvent) => e.key === 'Escape' && onclose();
		addEventListener('keydown', k);
		return () => removeEventListener('keydown', k);
	});
</script>

<div class="viewer" role="dialog" aria-label={item.title}>
	<header>
		<button class="x" onclick={onclose} aria-label="قفل">
			<svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
		</button>
		<div class="t"><b>{item.title}</b><small>{subject.emoji} {subject.short}</small></div>
		<a class="x" href={asset(item.file)} target="_blank" rel="noopener" aria-label="افتح في صفحة لوحدها">
			<svg width="16" height="16" viewBox="0 0 16 16"><path d="M9 3h4v4M13 3L7.5 8.5M12 9.5V13H3V4h3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" /></svg>
		</a>
	</header>
	<div class="body">
		{#if !loaded && item.kind === 'exam'}<div class="load"><i></i>بيفتح…</div>{/if}
		{#if item.kind === 'video'}
			<!-- svelte-ignore a11y_media_has_caption -->
			<video src={asset(item.file)} poster={item.poster ? asset(item.poster) : undefined} controls playsinline autoplay preload="metadata"></video>
		{:else}
			<iframe src={asset(item.file)} title={item.title} onload={() => (loaded = true)}></iframe>
		{/if}
	</div>
</div>

<style>
	.viewer { position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column; background: var(--bg); animation: vin var(--spring-d) var(--spring) both; }
	@keyframes vin { from { transform: translateY(100%); } }
	header { display: flex; align-items: center; gap: 10px; padding: calc(var(--safe-t) + 8px) 12px 8px; border-bottom: 0.5px solid var(--sep); background: var(--glass); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }
	.x { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--fg); flex: none; }
	.t { flex: 1; display: grid; text-align: center; }
	.t small { color: var(--fg2); font-size: 12px; }
	.body { position: relative; flex: 1; min-height: 0; background: #000; }
	iframe { width: 100%; height: 100%; border: 0; background: #fff; display: block; }
	video { width: 100%; height: 100%; object-fit: contain; display: block; }
	.load { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 10px; color: var(--fg2); background: var(--bg); }
	.load i { width: 26px; height: 26px; border-radius: 50%; border: 3px solid var(--fill); border-top-color: var(--accent); animation: sp 800ms linear infinite; }
	@keyframes sp { to { transform: rotate(360deg); } }
</style>
