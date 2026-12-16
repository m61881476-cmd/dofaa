<!-- شاشة 1: ساعة عقربها بيلف وسايب ذيل منوّر، وكل ما يعدّي على أيقونة تنوّر وتطلع شريحة «خلصت ✓» -->
<script lang="ts">
	const ICONS = [
		{ a: 35, e: '📝', chip: 'لخّصت محاضرة المحاسبة' },
		{ a: 105, e: '🎯', chip: 'جهزتلك 10 أسئلة' },
		{ a: 185, e: '🗂️', chip: 'راجعت البطاقات معاك' },
		{ a: 250, e: '🎙️', chip: 'كتبت محاضرة الاقتصاد' },
		{ a: 320, e: '🗓️', chip: 'خطة الأسبوع', wait: true }
	];
	let angle = $state(0);
	let lit = $state(-1);
	let chips = $state<number[]>([]);

	$effect(() => {
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce) { angle = 330; chips = [4, 3, 2]; return; }
		let raf = 0, t0 = 0, last = 0;
		const SPEED = 62; /* درجة في الثانية */
		const tick = (t: number) => {
			if (!t0) t0 = t;
			const a = ((t - t0) / 1000) * SPEED;
			angle = a;
			const deg = a % 360;
			const hit = ICONS.findIndex((x) => Math.abs(deg - x.a) < 9);
			lit = hit;
			/* أول لفة بس بتضيف الشرايح */
			for (let i = 0; i < ICONS.length; i++) {
				if (a >= ICONS[i].a && last < ICONS[i].a) chips = [i, ...chips].slice(0, 3);
			}
			last = a;
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});
	const pos = (a: number, r: number) => {
		const rad = ((a - 90) * Math.PI) / 180;
		return `left:${50 + r * Math.cos(rad)}%;top:${50 + r * Math.sin(rad)}%`;
	};
</script>

<div class="wrap">
	<div class="dial">
		<div class="trail" style="--a:{angle % 360}deg"></div>
		{#each Array(12) as _, i}<i class="tick" class:big={i % 3 === 0} style="transform:rotate({i * 30}deg)"></i>{/each}
		<svg class="glyph" style={pos(0, 30)} width="15" height="15" viewBox="0 0 16 16"><path d="M10.5 1.8A6.5 6.5 0 1 0 14.2 11 5.4 5.4 0 0 1 10.5 1.8z" fill="currentColor" /></svg>
		<svg class="glyph" style={pos(180, 30)} width="17" height="17" viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.2" fill="currentColor" /><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6 13 13M3 13l1.4-1.4M11.6 4.4 13 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
		<div class="hand" style="transform:rotate({angle}deg)"></div>
		<i class="hub"></i>
		{#each ICONS as ic, i}
			<span class="ic" class:lit={lit === i} style={pos(ic.a, 50)}>{ic.e}</span>
		{/each}
	</div>
	<div class="chips">
		{#each chips as i (i)}
			<div class="chip rise">
				<span>{ICONS[i].e}</span>
				<b>{ICONS[i].chip}</b>
				{#if ICONS[i].wait}<em><i></i>مستنية موافقتك</em>{:else}<s>✓</s>{/if}
			</div>
		{/each}
	</div>
</div>

<style>
	.wrap { display: grid; justify-items: center; gap: 18px; }
	.dial { position: relative; width: min(54vw, 214px); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, var(--bg2), var(--bg)); box-shadow: inset 0 0 0 1px var(--sep); }
	.trail { position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(from calc(var(--a) - 70deg), transparent, color-mix(in srgb, #F2B694 45%, transparent) 70deg, transparent 70.5deg); }
	.tick { position: absolute; inset: 0; }
	.tick::before { content: ''; position: absolute; left: 50%; top: 4%; width: 2px; height: 4%; margin-left: -1px; background: var(--fg3); border-radius: 2px; }
	.tick.big::before { height: 7%; background: var(--fg2); }
	.glyph { position: absolute; transform: translate(-50%, -50%); color: var(--fg2); font-size: 15px; }
	.hand { position: absolute; left: 50%; bottom: 50%; width: 2.5px; height: 42%; margin-left: -1.25px; background: #E8946C; border-radius: 2px; transform-origin: 50% 100%; will-change: transform; }
	.hub { position: absolute; left: 50%; top: 50%; width: 9px; height: 9px; margin: -4.5px; border-radius: 50%; background: #E8946C; }
	.ic { position: absolute; transform: translate(-50%, -50%); width: 40px; height: 40px; display: grid; place-items: center; border-radius: 50%; background: var(--bg2); box-shadow: var(--shadow), 0 0 0 1px var(--sep); font-size: 19px; transition: box-shadow 500ms, scale 500ms var(--bounce); }
	.ic.lit { scale: 1.18; box-shadow: 0 0 0 7px color-mix(in srgb, #F2B694 35%, transparent), 0 0 24px #F2B69488; }
	.chips { display: grid; gap: 7px; justify-items: center; min-height: 142px; }
	.chip { display: flex; align-items: center; gap: 8px; padding: 9px 14px; border-radius: 99px; background: var(--bg2); box-shadow: 0 0 0 1px var(--sep); font-size: 14.5px; white-space: nowrap; }
	.chip b { font-weight: 500; }
	.chip s { text-decoration: none; color: var(--green); font-weight: 700; }
	.chip em { font-style: normal; font-size: 12.5px; color: var(--fg2); display: flex; align-items: center; gap: 5px; }
	.chip em i { width: 7px; height: 7px; border-radius: 50%; background: var(--orange); }
</style>
