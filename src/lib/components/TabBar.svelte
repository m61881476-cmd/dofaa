<!-- شريط التابات العايم: كبسولة، والخلفية المنوّرة بتتزحلق للتاب المختار بـ spring -->
<script lang="ts">
	import { app, type Tab } from '#lib/app.svelte.ts';
	const TABS: { id: Tab; label: string; d: string }[] = [
		{ id: 'chat', label: 'المحادثة', d: 'M4 11.5C4 7.4 7.6 4.5 12 4.5s8 2.9 8 7-3.6 7-8 7c-1 0-2-.1-2.9-.4L5 19.5l1.1-3.3C4.8 14.9 4 13.3 4 11.5z' },
		{ id: 'study', label: 'المذاكرة', d: 'M4 5.5h6a2 2 0 012 2v11a2 2 0 00-2-2H4zM20 5.5h-6a2 2 0 00-2 2v11a2 2 0 012-2h6z' },
		{ id: 'lectures', label: 'محاضراتي', d: 'M9 3.5h6v9a3 3 0 01-6 0zM5.5 11a6.5 6.5 0 0013 0M12 17.5V21' },
		{ id: 'rank', label: 'الترتيب', d: 'M7 4.5h10v4a5 5 0 01-10 0zM7 6.5H4.5a2.5 2.5 0 002.7 3M17 6.5h2.5a2.5 2.5 0 01-2.7 3M12 13.5V17M8.5 20h7M9.5 17h5v3h-5z' }
	];
	const i = $derived(TABS.findIndex((t) => t.id === app.tab));
</script>

<nav class="tabs" aria-label="التابات">
	<span class="glow" style="--x:{i}"></span>
	{#each TABS as t}
		<button class:on={app.tab === t.id} onclick={() => (app.tab = t.id)} aria-label={t.label} aria-current={app.tab === t.id ? 'page' : undefined}>
			<svg width="24" height="24" viewBox="0 0 24 24"><path d={t.d} fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" /></svg>
			<small>{t.label}</small>
		</button>
	{/each}
</nav>

<style>
	.tabs { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); margin: 0 14px; padding: 5px; border-radius: 99px; background: var(--glass); backdrop-filter: blur(24px) saturate(1.6); -webkit-backdrop-filter: blur(24px) saturate(1.6); box-shadow: 0 0 0 0.5px var(--sep), 0 10px 30px -12px rgba(0, 0, 0, 0.35); }
	.glow { position: absolute; top: 5px; bottom: 5px; inset-inline-start: 5px; width: calc((100% - 10px) / 4); border-radius: 99px; background: var(--fill); transform: translateX(calc(var(--x) * -100%)); transition: transform 600ms var(--spring); }
	button { position: relative; display: grid; justify-items: center; gap: 1px; padding: 6px 0 5px; color: var(--fg2); transition: color 300ms, transform 300ms var(--snap); }
	button.on { color: var(--fg); }
	button:active { transform: scale(0.92); }
	small { font-size: 10.5px; font-weight: 600; }
</style>
