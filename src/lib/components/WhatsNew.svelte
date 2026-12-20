<!-- «الجديد في دُفعة»: شيت بيطلع لما حاجة تنزل، فيه رسمة بلون المادة وعنوان وزرار «افتحه» كبير. لو أكتر من حاجة، تقلب بينهم -->
<script lang="ts">
	import { findItem } from '#lib/finals.ts';
	import { app } from '#lib/app.svelte.ts';

	let k = $state(0);
	const list = $derived(app.whatsNew);
	const u = $derived(list[Math.min(k, list.length - 1)]);
	const hit = $derived(u?.item ? findItem(u.item) : undefined);
	const close = () => { app.whatsNew = []; k = 0; };
	function open() {
		if (u?.item) app.openItem = u.item;
		app.tab = 'study';
		close();
	}
	const clean = (t: string) => t.replace(/\s*[\p{Extended_Pictographic}\u{FE0F}]+\s*$/u, '');
	const emo = (t: string) => t.match(/[\p{Extended_Pictographic}]\u{FE0F}?\s*$/u)?.[0]?.trim() ?? '✨';
</script>

{#if u}
	<div class="scrim" onclick={close} role="presentation"></div>
	<div class="card" role="dialog" aria-label="الجديد في دُفعة" style="--c:{hit?.s.color ?? 'var(--accent)'}">
		{#key u.id}
			<div class="art">
				<span class="b b1"></span><span class="b b2"></span><span class="b b3"></span>
				<span class="sheet s1"></span><span class="sheet s2"></span>
				<span class="sheet s3"><i></i><i></i><i></i><em>{emo(u.title)}</em></span>
				<span class="lbl">جديد في دُفعة</span>
				<button class="x" onclick={close} aria-label="اقفل">
					<svg viewBox="0 0 20 20" width="14" height="14"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" /></svg>
				</button>
			</div>
			<div class="tx rise">
				<b>{clean(u.title)}</b>
				<p>{u.body}</p>
				{#if hit}<small>{hit.s.emoji} {hit.s.name}</small>{/if}
			</div>
		{/key}
		<button class="go" onclick={open}>{hit ? 'افتحه' : 'وريني'}</button>
		{#if list.length > 1}
			<div class="dots">
				{#each list as x, j (x.id)}<button class:on={j === k} onclick={() => (k = j)} aria-label="خبر {j + 1}"></button>{/each}
			</div>
		{:else}
			<button class="later" onclick={close}>بعدين</button>
		{/if}
	</div>
{/if}

<style>
	.scrim { position: fixed; inset: 0; z-index: 60; background: rgba(0, 0, 0, 0.45); backdrop-filter: blur(3px); -webkit-backdrop-filter: blur(3px); animation: f 300ms both; }
	@keyframes f { from { opacity: 0; } }
	.card { position: fixed; z-index: 61; inset: auto 10px calc(var(--safe-b) + 10px); max-width: 460px; margin: 0 auto; padding: 10px 10px 16px; border-radius: 30px; background: var(--bg2); box-shadow: 0 20px 60px -20px rgba(0, 0, 0, 0.55); display: grid; gap: 14px; animation: up var(--spring-d) var(--spring) both; }
	@keyframes up { from { transform: translateY(110%); } }
	.art { position: relative; height: 190px; border-radius: 22px; overflow: hidden; background: radial-gradient(120% 90% at 70% 0%, color-mix(in srgb, var(--c) 70%, #fff), color-mix(in srgb, var(--c) 85%, #000) 75%); }
	.b { position: absolute; border-radius: 50%; filter: blur(2px); opacity: 0.55; animation: drift 7s ease-in-out infinite alternate; }
	.b1 { width: 120px; height: 120px; top: -30px; inset-inline-start: -20px; background: rgba(255, 255, 255, 0.35); }
	.b2 { width: 70px; height: 70px; bottom: -10px; inset-inline-end: 30px; background: rgba(255, 255, 255, 0.25); animation-delay: -2s; }
	.b3 { width: 40px; height: 40px; top: 30px; inset-inline-end: 22%; background: rgba(255, 255, 255, 0.3); animation-delay: -4s; }
	@keyframes drift { to { transform: translate(12px, 10px) scale(1.08); } }
	.sheet { position: absolute; left: 50%; top: 52%; width: 98px; height: 124px; border-radius: 10px; background: #fff; box-shadow: 0 16px 30px -12px rgba(0, 0, 0, 0.5); translate: -50% -50%; }
	.s1 { rotate: -14deg; opacity: 0.55; animation: in1 900ms var(--bounce) both; }
	.s2 { rotate: 9deg; opacity: 0.75; animation: in2 900ms 80ms var(--bounce) both; }
	.s3 { display: grid; align-content: center; justify-items: center; gap: 7px; padding: 0 16px; animation: in3 900ms 160ms var(--bounce) both; }
	@keyframes in1 { from { rotate: 0deg; scale: 0.6; opacity: 0; } }
	@keyframes in2 { from { rotate: 0deg; scale: 0.6; opacity: 0; } }
	@keyframes in3 { from { scale: 0.4; opacity: 0; translate: -50% 10%; } }
	.s3 i { display: block; width: 100%; height: 5px; border-radius: 3px; background: #e3e3e8; }
	.s3 i:nth-child(3) { width: 62%; }
	.s3 em { font-style: normal; font-size: 30px; order: -1; }
	.lbl { position: absolute; top: 12px; inset-inline-start: 14px; padding: 4px 10px; border-radius: 99px; font-size: 12px; font-weight: 700; color: #fff; background: rgba(0, 0, 0, 0.25); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
	.x { position: absolute; top: 10px; inset-inline-end: 10px; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; color: #fff; background: rgba(0, 0, 0, 0.28); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
	.tx { display: grid; gap: 6px; padding: 0 8px; text-align: center; }
	.tx b { font-size: 21px; line-height: 1.3; }
	.tx p { margin: 0; color: var(--fg2); font-size: 14.5px; line-height: 1.55; }
	.tx small { color: var(--fg2); font-size: 12.5px; }
	.go { margin: 2px 8px 0; padding: 15px; border-radius: 99px; font-size: 17px; font-weight: 700; color: var(--btn-ink); background: var(--btn); transition: transform 300ms var(--snap); }
	.go:active { transform: scale(0.96); }
	.later { justify-self: center; font-size: 14px; color: var(--fg2); padding: 4px 12px; }
	.dots { display: flex; justify-content: center; gap: 7px; }
	.dots button { width: 7px; height: 7px; border-radius: 99px; background: var(--fg3); transition: width 400ms var(--spring), background 300ms; }
	.dots button.on { width: 20px; background: var(--fg); }
</style>
