<!-- شاشة 5: الربط. كل صف بزرار «اربط» وبيتربط قدامك خطوة خطوة (الحقيقي بس اللي بيقول «اتربط») -->
<script lang="ts">
	import { links, LINKS, SOON } from '#lib/links.svelte.ts';
	$effect(() => links.sync());
</script>

<div class="wrap">
	{#each LINKS as r, i (r.id)}
		{@const s = links.st[r.id]}
		<div class="row rise {s}" style="--i:{i + 2}">
			<span class="e" style="--c:{r.c}">{r.e}</span>
			<div class="tx"><b>{r.t}</b>{#key links.line[r.id] + s}<small class:pulse={s === 'busy'}>{s === 'ok' ? r.ok : links.line[r.id] || r.d}</small>{/key}</div>
			{#if s === 'ok'}<span class="st">اتربط <i class="pop">✓</i></span>
			{:else if s === 'busy'}<i class="spin"></i>
			{:else}<button class="go" onclick={() => links.link(r.id)}>{s === 'no' ? 'تاني' : 'اربط'}</button>{/if}
		</div>
	{/each}
	<p class="cap rise" style="--i:7">قريبًا</p>
	<div class="more">{#each SOON as m, i (m.t)}<span class="chip pop" style="--i:{i + 8}">{m.e} {m.t} 🔒</span>{/each}</div>
</div>

<style>
	.wrap { display: grid; grid-auto-rows: max-content; gap: 8px; width: 100%; }
	.row { display: flex; align-items: center; gap: 12px; padding-block: 8px; padding-inline: 12px 10px; min-height: 58px; border-radius: 20px; background: var(--bg2); box-shadow: 0 0 0 1px var(--sep); transition: background 400ms, box-shadow 400ms; }
	.row.busy { box-shadow: 0 0 0 1.5px var(--accent); }
	.row.ok { background: color-mix(in srgb, var(--green) 14%, var(--bg2)); box-shadow: 0 0 0 1px color-mix(in srgb, var(--green) 30%, transparent); }
	.e { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 10px; background: color-mix(in srgb, var(--c) 18%, transparent); font-size: 19px; flex: none; }
	.tx { flex: 1; display: grid; text-align: start; }
	.tx b { font-weight: 600; }
	.tx small { font-size: 12.5px; color: var(--fg2); animation: fadein 300ms both; }
	.ok .tx small { color: var(--green); }
	.pulse { animation: fadein 300ms both, pl 1.2s ease-in-out infinite !important; }
	@keyframes fadein { from { opacity: 0; translate: 0 3px; } }
	@keyframes pl { 50% { opacity: 0.45; } }
	.go { padding: 8px 16px; border-radius: 99px; background: var(--accent); color: #fff; font: inherit; font-weight: 700; font-size: 14px; transition: transform 200ms; }
	.go:active { transform: scale(0.92); }
	.st { display: flex; align-items: center; gap: 7px; color: var(--green); font-size: 14px; white-space: nowrap; }
	.st i { font-style: normal; width: 24px; height: 24px; border-radius: 50%; background: var(--green); color: #fff; display: grid; place-items: center; font-size: 12px; }
	.spin { width: 22px; height: 22px; margin-inline-end: 8px; border-radius: 50%; border: 2.5px solid var(--fill); border-top-color: var(--accent); animation: sp 700ms linear infinite; }
	@keyframes sp { to { transform: rotate(360deg); } }
	.cap { margin: 6px 0 0; text-align: center; color: var(--fg2); font-size: 13px; }
	.more { display: flex; flex-wrap: wrap; gap: 7px; justify-content: center; }
	.chip { padding: 6px 12px; border-radius: 99px; background: var(--bg2); box-shadow: 0 0 0 1px var(--sep); font-size: 13px; color: var(--fg2); }
</style>
