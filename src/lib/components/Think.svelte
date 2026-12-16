<!-- «بيفكر» زي Claude: كلمة بتلمع وبتتغير، وخطوات بتظهر واحدة واحدة على خط، وبعدها بيتقفل لسطر «فكّر 3 ثواني» تقدر تفتحه -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { THINK_WORDS, type Step, type Who } from '#lib/chat.ts';
	let { who, steps, live = false, secs = 0, ondone, ontick }: { who: Who; steps: Step[]; live?: boolean; secs?: number; ondone?: (secs: number) => void; ontick?: () => void } = $props();
	const NAME = { sanad: 'سَنَد', wanas: 'وَنَس' } as const;
	/* بتتاخد مرة واحدة أول ما الرسالة تظهر: لو قديمة بتبان مقفولة على طول */
	const init = untrack(() => ({ live, n: steps.length, logs: steps.map((s) => s.logs.length), secs }));
	let shownSteps = $state(init.live ? 0 : init.n);
	let shownLogs = $state<number[]>(init.live ? [] : init.logs);
	let word = $state(0);
	let open = $state(init.live);
	let took = $state(init.secs);
	const reduce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const sleep = (ms: number) => new Promise((r) => setTimeout(r, reduce() ? ms / 4 : ms));

	$effect(() => {
		if (!init.live) return;
		let stop = false;
		const t0 = performance.now();
		const rot = setInterval(() => (word = (word + 1) % THINK_WORDS[who].length), 1100);
		(async () => {
			await sleep(450);
			for (let i = 0; i < steps.length && !stop; i++) {
				shownSteps = i + 1;
				shownLogs[i] = 0;
				ontick?.();
				await sleep(520);
				for (let j = 0; j < steps[i].logs.length && !stop; j++) { shownLogs[i] = j + 1; ontick?.(); await sleep(330); }
				await sleep(240);
			}
			clearInterval(rot);
			if (stop) return;
			took = Math.max(1, Math.round((performance.now() - t0) / 1000));
			await sleep(250);
			open = false;
			ondone?.(took);
		})();
		return () => { stop = true; clearInterval(rot); };
	});
	const running = $derived(init.live && live && open);
</script>

<div class="think {who}" class:running>
	<button class="head" onclick={() => !running && (open = !open)} aria-expanded={open} disabled={running}>
		{#if running}
			<span class="orb" aria-hidden="true"><i></i><i></i><i></i></span>
			{#key word}<span class="shimmer w">{NAME[who]} {THINK_WORDS[who][word]}…</span>{/key}
		{:else}
			<span class="done">فكّر {took} {took === 1 ? 'ثانية' : took <= 10 ? 'ثواني' : 'ثانية'}</span>
			<i class="chev" class:up={open}>‹</i>
		{/if}
	</button>
	<div class="body" class:open><div>
		<ol>
			{#each steps.slice(0, shownSteps) as s, i}
				<li class:cur={running && i === shownSteps - 1}>
					<b>{s.t}</b>
					{#each s.logs.slice(0, shownLogs[i] ?? 0) as l}<span class="log">{l}</span>{/each}
				</li>
			{/each}
		</ol>
	</div></div>
</div>

<style>
	.think { --c: var(--accent); margin-bottom: 6px; }
	.think.wanas { --c: #e8946c; }
	.head { display: flex; align-items: center; gap: 8px; min-height: 28px; font-size: 14.5px; color: var(--fg2); }
	.head:disabled { cursor: default; }
	/* اللمعة اللي بتمشي على الكلام زي Claude */
	.shimmer { background: linear-gradient(90deg, var(--fg3) 0%, var(--fg3) 35%, var(--fg) 50%, var(--fg3) 65%, var(--fg3) 100%); background-size: 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: sh 1.6s linear infinite; font-weight: 500; }
	@keyframes sh { from { background-position: 100% 0; } to { background-position: -150% 0; } }
	.w { animation: sh 1.6s linear infinite, wi 400ms var(--spring) both; }
	@keyframes wi { from { opacity: 0; transform: translateY(5px); } }
	.orb { position: relative; width: 16px; height: 16px; }
	.orb i { position: absolute; inset: 0; border-radius: 50%; border: 1.5px solid var(--c); opacity: 0; animation: orb 1.8s ease-out infinite; }
	.orb i:nth-child(2) { animation-delay: 0.6s; } .orb i:nth-child(3) { animation-delay: 1.2s; }
	@keyframes orb { 0% { transform: scale(0.2); opacity: 1; } 100% { transform: scale(1.1); opacity: 0; } }
	.done { font-weight: 500; }
	.chev { font-style: normal; font-size: 18px; transition: transform 400ms var(--spring); transform: rotate(0); }
	.chev.up { transform: rotate(-90deg); }
	.body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 520ms var(--spring); }
	.body.open { grid-template-rows: 1fr; }
	.body > div { overflow: hidden; }
	ol { list-style: none; margin: 6px 0 4px; padding: 0 0 0 0; padding-inline-start: 14px; border-inline-start: 1.5px solid var(--sep); display: grid; gap: 8px; }
	li { position: relative; display: grid; gap: 2px; animation: wi 450ms var(--spring) both; }
	li::before { content: ''; position: absolute; inset-inline-start: -19px; top: 8px; width: 8px; height: 8px; border-radius: 50%; background: var(--fg3); }
	li.cur::before { background: var(--c); box-shadow: 0 0 0 4px color-mix(in srgb, var(--c) 25%, transparent); animation: pu 1s ease-in-out infinite; }
	@keyframes pu { 50% { box-shadow: 0 0 0 7px color-mix(in srgb, var(--c) 10%, transparent); } }
	li b { font-size: 14px; font-weight: 600; color: var(--fg); }
	li.cur b { color: var(--c); }
	.log { font-size: 13px; color: var(--fg2); animation: wi 350ms var(--spring) both; }
	.log::before { content: '↳ '; color: var(--fg3); }
</style>
