<!-- ألبوم اللحظات: كارت لكل مشهد. اللي عشته بيتفتح ويتحرك، والباقي مقفول ومكتوب إمتى بييجي -->
<script lang="ts">
	import Sheet from './Sheet.svelte';
	import Stage from './Stage.svelte';
	import { MOMENTS } from '#lib/moments.ts';
	import type { SceneId } from '#lib/px/stage.ts';
	import { app } from '#lib/app.svelte.ts';
	let { open = $bindable(false) }: { open?: boolean } = $props();
	const IDS = Object.keys(MOMENTS) as SceneId[];
	const got = $derived(IDS.filter((x) => app.seenScenes.includes(x)).length);
	let pick = $state<SceneId | ''>('');
	const big = $derived<SceneId>(pick || app.scene || 'sky');
	const has = (id: SceneId) => app.seenScenes.includes(id);
</script>

<Sheet bind:open title="ألبوم اللحظات">
	{#if open}
		<div class="big">
			{#if has(big)}<Stage id={big} line={false} />{:else}<div class="lk"><b>🔒</b></div>{/if}
			<div class="cap"><b>{MOMENTS[big].name}</b><span>{MOMENTS[big].when}</span></div>
		</div>
		<p class="n">جمعت {got} من {IDS.length}. كل لحظة بتتفتح لما تعيشها.</p>
		<div class="grid">
			{#each IDS as id, i (id)}
				<button class:on={big === id} class:off={!has(id)} style="--i:{i}" onclick={() => (pick = id)} aria-label="{MOMENTS[id].name}{has(id) ? '' : '، لسه مقفول'}">
					<span class="th"><Stage {id} line={false} fine={false} />{#if !has(id)}<i>🔒</i>{/if}</span><small>{MOMENTS[id].name}</small>
				</button>
			{/each}
		</div>
	{/if}
</Sheet>

<style>
	.big { border-radius: 20px; overflow: hidden; background: var(--bg); box-shadow: 0 0 0 0.5px var(--sep); }
	.lk { aspect-ratio: 2; display: grid; place-items: center; font-size: 34px; background: #17161a; }
	.cap { display: grid; gap: 1px; padding: 10px 14px 12px; }
	.cap b { font-size: 17px; } .cap span { font-size: 14px; color: var(--fg2); }
	.n { margin: 14px 2px 10px; font-size: 14px; color: var(--fg2); }
	.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 10px; }
	button { display: grid; gap: 5px; text-align: start; transition: transform 300ms var(--snap); }
	button:active { transform: scale(0.96); }
	.th { position: relative; display: block; border-radius: 13px; overflow: hidden; box-shadow: 0 0 0 0.5px var(--sep); }
	.on .th { box-shadow: 0 0 0 2.5px #d97757; }
	.off .th :global(canvas) { filter: grayscale(1) brightness(0.28) blur(1px); animation: none; }
	i { position: absolute; inset: 0; display: grid; place-items: center; font-style: normal; font-size: 19px; }
	small { font-size: 13px; font-weight: 600; padding: 0 3px; } .off small { color: var(--fg2); font-weight: 500; }
</style>
