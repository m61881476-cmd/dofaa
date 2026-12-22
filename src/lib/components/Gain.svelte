<!-- لما تاخد XP: كبسولة صغيرة فوق، ووَنَس بتفرح، ولو بادج أو مستوى جديد بتبان معاها -->
<script lang="ts">
	import Character from './Character.svelte';
	import { app } from '#lib/app.svelte.ts';
	import { xp, BADGES } from '#lib/xp.svelte.ts';
</script>

{#if xp.last}
	{#key xp.last}
		<div class="gain" class:low={app.viewing} role="status">
			<span class="w"><Character who="wanas" size={30} mood="happy" still /></span>
			<span class="tx">
				<b>+{xp.last.n} XP <span>· {xp.last.why}</span></b>
				{#if xp.last.level}<small>🎉 مستوى جديد: {xp.last.level}</small>
				{:else if xp.last.badge}<small>{BADGES[xp.last.badge].e} بادج جديد: {BADGES[xp.last.badge].t}</small>{/if}
			</span>
		</div>
	{/key}
{/if}

<style>
	.gain { position: fixed; left: 50%; top: calc(var(--safe-t) + 66px); z-index: 60; display: flex; align-items: center; gap: 10px; padding: 6px 16px 6px 8px; border-radius: 99px; background: var(--glass); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); box-shadow: var(--shadow), 0 0 0 0.5px var(--sep); animation: g 2600ms var(--spring) both; white-space: nowrap; }
	/* وإنت جوه امتحان: تحت، عشان ماتغطيش عنوان الورقة */
	.gain.low { top: auto; bottom: calc(var(--safe-b, 0px) + 20px); }
	@keyframes g { 0% { transform: translate(-50%, -30px) scale(0.8); opacity: 0; } 14% { transform: translate(-50%, 0) scale(1); opacity: 1; } 86% { transform: translate(-50%, 0); opacity: 1; } 100% { transform: translate(-50%, -20px) scale(0.9); opacity: 0; } }
	.w { width: 34px; height: 34px; border-radius: 50%; background: var(--bg2); display: grid; place-items: end center; overflow: hidden; }
	.tx { display: grid; }
	b { font-size: 14.5px; color: var(--green); }
	b span { color: var(--fg); font-weight: 500; }
	small { font-size: 12.5px; }
</style>
