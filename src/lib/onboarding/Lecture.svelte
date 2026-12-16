<!-- شاشة 3 و4: كارت محاضرة بيمشي خطوة خطوة. مؤشر عليه اسم «سَنَد» بيدوس، والشبابيك بتتراص وكل واحد بيخلص بـ ✓.
     part 1: التسجيل ← الكلام المكتوب. part 2: الملخص ← الامتحان. -->
<script lang="ts">
	let { part = 1 }: { part?: 1 | 2 } = $props();

	const LINES = ['النهارده هنتكلم عن انضمام شريك جديد…', 'أول خطوة: إعادة تقدير الأصول والخصوم', 'وبعدين نحسب الشهرة لو الشريك دفع زيادة'];
	const SUM = ['إعادة التقدير الأول', 'الشهرة = المدفوع − نصيبه', 'الاحتياطي بيتوزع على القدام'];

	const steps = $derived(part === 1
		? [{ k: 'rec', t: 'التسجيل', s: 'بيسجّل…' }, { k: 'txt', t: 'الكلام المكتوب', s: 'بيكتب اللي الدكتور بيقوله…' }]
		: [{ k: 'sum', t: 'الملخص', s: 'الملخص بيتجهز…' }, { k: 'quiz', t: 'امتحان 10 أسئلة', s: 'الامتحان بيتجهز…' }]);
	let at = $state(0); /* الخطوة الحالية */
	let done = $state(0); /* عدد اللي خلصوا */
	let typed = $state(0); /* سطور الكلام/الملخص اللي ظهرت */
	let cursor = $state<'tool' | 'mic' | 'away'>('away');

	$effect(() => {
		part;
		at = 0; done = 0; typed = 0; cursor = 'away';
		const T: ReturnType<typeof setTimeout>[] = [];
		const q = (ms: number, f: () => void) => T.push(setTimeout(f, ms));
		q(500, () => (cursor = 'mic'));
		q(1100, () => (cursor = 'tool'));
		q(1500, () => (typed = 1));
		q(2100, () => (typed = 2));
		q(2700, () => (typed = 3));
		q(3200, () => { done = 1; at = 1; typed = 0; cursor = 'mic'; });
		q(3900, () => (typed = 1));
		q(4400, () => (typed = 2));
		q(4900, () => (typed = 3));
		q(5500, () => { done = 2; cursor = 'away'; });
		return () => T.forEach(clearTimeout);
	});
</script>

<div class="stage rise" style="--i:2">
	<div class="stack">
		{#each steps as st, i}
			{#if i <= at}
				<div class="win pop" class:back={i < at} style="--d:{at - i}">
					<div class="bar"><i></i><i></i><i></i><span>{st.t}</span>{#if done > i}<b class="ok pop">✓</b>{/if}</div>
					{#if i === at}
						<div class="body">
							{#if st.k === 'rec'}
								<div class="wave">{#each Array(24) as _, j}<i style="--j:{j}"></i>{/each}</div>
								<div class="lines">{#each LINES.slice(0, typed) as l}<p class="rise">{l}</p>{/each}</div>
							{:else if st.k === 'txt'}
								<div class="lines">{#each LINES as l, j}<p class:dim={j >= typed}>{l}</p>{/each}</div>
							{:else if st.k === 'sum'}
								<div class="lines sum">{#each SUM.slice(0, typed) as l}<p class="rise">🔑 {l}</p>{/each}</div>
							{:else}
								<div class="quiz">
									<p>الشهرة بتظهر لما الشريك الجديد…</p>
									{#each ['يدفع أقل من نصيبه', 'يدفع أكتر من نصيبه', 'يدفع نفس نصيبه'] as o, j}
										<span class="opt" class:right={typed >= 2 && j === 1}>{o}</span>
									{/each}
								</div>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
		{/each}
	</div>
	<div class="dock">
		<span class="tool" class:on={cursor === 'mic'}>🎙️</span><span class="tool">📝</span><span class="tool">🎯</span><span class="tool">📤</span>
		<div class="cursor {cursor}"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 2l12 6-5 1.5L8 15z" fill="#fff" stroke="#000" stroke-width="1.2" stroke-linejoin="round" /></svg><em>سَنَد</em></div>
	</div>
</div>
<div class="status">
	<b>محاضرة المحاسبة · الأحد</b>
	{#if done >= steps.length}<span class="pop"><i class="tick">✓</i>{part === 1 ? 'اتكتبت كلها' : 'جاهزة تذاكرها'}</span>
	{:else}<span><i class="spin"></i>{steps[at].s}</span>{/if}
</div>

<style>
	.stage { position: relative; width: 100%; height: 250px; border-radius: var(--r-lg); background: var(--bg2); box-shadow: 0 0 0 1px var(--sep); display: grid; place-items: center; overflow: hidden; }
	.stack { position: relative; width: 78%; height: 160px; margin-top: -14px; }
	.win { position: absolute; inset: 0; border-radius: 12px; background: var(--bg); box-shadow: var(--shadow), 0 0 0 1px var(--sep); overflow: hidden; transition: transform 600ms var(--spring), opacity 600ms; }
	.win { transition: translate 600ms var(--spring), scale 600ms var(--spring), opacity 600ms; }
	.win.back { translate: 0 calc(var(--d) * -13px); scale: calc(1 - var(--d) * 0.06); opacity: calc(1 - var(--d) * 0.3); }
	.bar { display: flex; align-items: center; gap: 4px; padding: 7px 10px; font-size: 11.5px; color: var(--fg2); border-bottom: 1px solid var(--sep); }
	.bar i { width: 6px; height: 6px; border-radius: 50%; background: var(--fg3); }
	.bar span { flex: 1; text-align: center; font-weight: 600; }
	.ok { width: 16px; height: 16px; border-radius: 50%; background: var(--green); color: #fff; font-size: 10px; display: grid; place-items: center; }
	.body { height: 128px; padding: 10px 12px; font-size: 12.5px; }
	.wave { display: flex; align-items: center; gap: 2.5px; height: 30px; justify-content: center; }
	.wave i { width: 3px; height: 100%; border-radius: 2px; background: #E8946C; animation: wv 900ms ease-in-out infinite alternate; animation-delay: calc(var(--j) * -77ms); transform-origin: center; }
	@keyframes wv { from { transform: scaleY(0.15); } to { transform: scaleY(1); } }
	.lines p { margin: 4px 0 0; line-height: 1.45; }
	.lines p.dim { opacity: 0.25; }
	.sum p { font-weight: 600; }
	.quiz p { margin: 0 0 6px; font-weight: 600; }
	.opt { display: block; padding: 4px 9px; margin-top: 4px; border-radius: 8px; background: var(--fill2); transition: background 400ms, color 400ms; }
	.opt.right { background: var(--green); color: #fff; }
	.dock { position: absolute; bottom: 12px; display: flex; gap: 6px; padding: 5px; border-radius: 12px; background: var(--bg); box-shadow: 0 0 0 1px var(--sep); }
	.tool { width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; font-size: 15px; background: var(--fill2); transition: transform 400ms var(--bounce), background 300ms; }
	.tool.on { background: #F2B69466; transform: scale(1.12); }
	.cursor { position: absolute; left: 0; top: 0; display: flex; align-items: flex-start; transition: transform 700ms var(--spring); pointer-events: none; }
	.cursor em { font-style: normal; font-size: 11px; font-weight: 600; background: #E8946C; color: #fff; padding: 1px 7px; border-radius: 99px; margin-top: 12px; }
	.cursor.away { transform: translate(-60px, 60px); }
	.cursor.mic { transform: translate(124px, 16px); }
	.cursor.tool { transform: translate(40px, -60px); }
	.status { display: grid; justify-items: center; gap: 3px; margin-top: 14px; font-size: 14.5px; }
	.status span { display: flex; align-items: center; gap: 6px; color: var(--fg2); font-size: 13.5px; }
	.spin { width: 12px; height: 12px; border-radius: 50%; border: 2px solid var(--fg3); border-top-color: var(--fg); animation: sp 800ms linear infinite; }
	@keyframes sp { to { transform: rotate(360deg); } }
	.tick { font-style: normal; width: 15px; height: 15px; border-radius: 50%; background: var(--green); color: #fff; font-size: 9.5px; display: grid; place-items: center; }
</style>
