<!-- محاضراتي: كل محاضرة سجلتها وحالتها، والكلام كله، ولما تجهز: الملخص وامتحان وَنَس -->
<script lang="ts">
	import Character from './Character.svelte';
	import Sheet from './Sheet.svelte';
	import { lectures, STATUS, type Lecture } from '#lib/lectures.svelte.ts';
	import { xp } from '#lib/xp.svelte.ts';
	import { app } from '#lib/app.svelte.ts';

	let { onrecord }: { onrecord: () => void } = $props();
	let cur = $state<Lecture | null>(null);
	let open = $state(false);
	let mode = $state<'text' | 'sum' | 'quiz'>('text');
	let qi = $state(0), picked = $state<number | null>(null), score = $state(0);

	function show(l: Lecture) { cur = l; mode = l.status === 'ready' ? 'sum' : 'text'; open = true; qi = 0; picked = null; score = 0; }
	const date = (d: string) => new Date(d).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
	function pick(k: number) {
		if (picked != null || !cur?.quiz) return;
		picked = k;
		if (k === cur.quiz[qi].a) score++;
	}
	function nextQ() {
		if (!cur?.quiz) return;
		if (qi + 1 < cur.quiz.length) { qi++; picked = null; return; }
		const pct = Math.round((score / cur.quiz.length) * 100);
		if ((cur.best ?? -1) < pct) lectures.set(cur.id, { best: pct });
		xp.add(10 + score * 5, `جبت ${score}/${cur.quiz.length} في الامتحان`);
		qi = cur.quiz.length;
	}
	async function resend() { if (cur && (await lectures.sendToMohamed(cur, app.name))) { lectures.set(cur.id, { status: 'sent' }); } }
	function del() { if (cur && confirm('تمسح المحاضرة دي؟')) { lectures.remove(cur.id); open = false; } }
</script>

<div class="page">
	<h1 class="rise">محاضراتي</h1>
	<button class="new rise" style="--i:1" onclick={onrecord}>
		<span class="mic"><span class="bars"><i></i><i></i><i></i><i></i></span></span>
		<span class="tx"><b>سجّل محاضرة جديدة</b><small>سَنَد هيكتب اللي الدكتور بيقوله وهو بيتقال</small></span>
	</button>

	{#if lectures.list.length}
		<div class="list">
			{#each lectures.list as l, k (l.id)}
				<button class="lec rise" style="--i:{k + 2}" onclick={() => show(l)}>
					<span class="ic">{l.status === 'ready' ? '✨' : '🎙️'}</span>
					<span class="tx"><b>محاضرة {l.subject}</b><small>{date(l.date)} · {l.text.split(/\s+/).length} كلمة</small></span>
					<span class="st" style="--c:{STATUS[l.status].c}">{STATUS[l.status].t}</span>
				</button>
			{/each}
		</div>
	{:else}
		<div class="empty rise" style="--i:2">
			<span class="who"><Character who="sanad" size={84} /></span>
			<p>لسه مفيش محاضرات. في المحاضرة الجاية دوس 🎙️ وأنا هكتبلك كل كلمة.</p>
		</div>
	{/if}
</div>

<Sheet bind:open title={cur ? `محاضرة ${cur.subject}` : ''}>
	{#if cur}
		<div class="tabs">
			{#if cur.status === 'ready'}<button class:on={mode === 'sum'} onclick={() => (mode = 'sum')}>الملخص</button>{/if}
			{#if cur.quiz?.length}<button class:on={mode === 'quiz'} onclick={() => { mode = 'quiz'; qi = 0; picked = null; score = 0; }}>امتحان وَنَس 🎯</button>{/if}
			<button class:on={mode === 'text'} onclick={() => (mode = 'text')}>الكلام كله</button>
		</div>
		{#if mode === 'sum'}
			<div class="box">{cur.summary}</div>
		{:else if mode === 'quiz' && cur.quiz}
			{#if qi < cur.quiz.length}
				{@const q = cur.quiz[qi]}
				<p class="qn">سؤال {qi + 1} من {cur.quiz.length}</p>
				<h3>{q.q}</h3>
				<div class="opts">
					{#each q.o as o, k}
						<button class="opt" class:right={picked != null && k === q.a} class:wrong={picked === k && k !== q.a} onclick={() => pick(k)}>{o}</button>
					{/each}
				</div>
				{#if picked != null}<button class="btn-main" onclick={nextQ}>{qi + 1 < cur.quiz.length ? 'اللي بعده' : 'النتيجة'}</button>{/if}
			{:else}
				<div class="result pop"><Character who="wanas" size={80} mood="happy" /><b>{score} من {cur.quiz.length}</b><p>{score === cur.quiz.length ? 'العلامة الكاملة!! 👑' : score >= cur.quiz.length / 2 ? 'عاش 🔥 كمّل كده' : 'ولا يهمك 🤍 راجع الملخص وجرّب تاني'}</p></div>
			{/if}
		{:else}
			<div class="box">{cur.text}</div>
			<p class="code">كود المحاضرة: <b dir="ltr">{cur.id}</b> · {STATUS[cur.status].t}</p>
		{/if}
		<div class="acts">
			{#if cur.status !== 'ready'}<button class="btn-main" onclick={resend}>📤 {cur.status === 'draft' ? 'ابعتها لمحمد' : 'ابعتها تاني'}</button>{/if}
			<button class="del" onclick={del}>امسح المحاضرة</button>
		</div>
	{/if}
</Sheet>

<style>
	.page { height: 100%; overflow-y: auto; padding: 4px 16px 24px; }
	h1 { font-size: 30px; margin: 6px 4px 14px; }
	.new { display: flex; align-items: center; gap: 12px; width: 100%; padding: 14px; border-radius: var(--r-lg); background: var(--btn); color: var(--btn-ink); text-align: start; transition: transform 300ms var(--snap); }
	.new:active { transform: scale(0.98); }
	.mic { width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--btn-ink) 14%, transparent); flex: none; }
	.bars { display: flex; gap: 3px; align-items: center; height: 20px; }
	.bars i { width: 3px; border-radius: 2px; background: currentColor; animation: wv 900ms ease-in-out infinite alternate; }
	.bars i:nth-child(2) { animation-delay: -300ms; } .bars i:nth-child(3) { animation-delay: -600ms; } .bars i:nth-child(4) { animation-delay: -150ms; }
	@keyframes wv { from { height: 5px; } to { height: 18px; } }
	.tx { display: grid; flex: 1; }
	.tx small { opacity: 0.65; font-size: 13px; }
	.list { display: grid; gap: 10px; margin-top: 16px; }
	.lec { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: var(--r-lg); background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); text-align: start; }
	.ic { width: 40px; height: 40px; border-radius: 12px; background: var(--fill2); display: grid; place-items: center; font-size: 19px; }
	.st { font-size: 12px; padding: 3px 9px; border-radius: 99px; color: var(--c); background: color-mix(in srgb, var(--c) 14%, transparent); white-space: nowrap; }
	.empty { display: grid; justify-items: center; text-align: center; margin-top: 40px; color: var(--fg2); }
	.who { width: 110px; height: 110px; border-radius: 32px; background: var(--bg2); display: grid; place-items: end center; overflow: hidden; }
	.tabs { display: flex; padding: 2px; border-radius: 9px; background: var(--fill); margin-bottom: 12px; }
	.tabs button { flex: 1; padding: 6px; border-radius: 7px; font-size: 14px; }
	.tabs .on { background: var(--bg2); font-weight: 600; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15); }
	.box { white-space: pre-wrap; padding: 14px; border-radius: var(--r); background: var(--bg2); line-height: 1.8; font-size: 16px; max-height: 46vh; overflow-y: auto; }
	.code { color: var(--fg2); font-size: 13px; text-align: center; }
	.acts { display: grid; gap: 8px; margin-top: 14px; }
	.del { color: var(--red); padding: 10px; }
	.qn { color: var(--fg2); font-size: 13px; margin: 0; }
	h3 { margin: 4px 0 12px; font-size: 18px; line-height: 1.6; }
	.opts { display: grid; gap: 8px; margin-bottom: 12px; }
	.opt { padding: 13px 14px; border-radius: var(--r); background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); text-align: start; transition: background 300ms, transform 400ms var(--bounce); }
	.opt.right { background: var(--green); color: #fff; transform: scale(1.02); }
	.opt.wrong { background: var(--red); color: #fff; animation: shake 400ms; }
	@keyframes shake { 25% { translate: 6px; } 75% { translate: -6px; } }
	.result { display: grid; justify-items: center; text-align: center; padding: 10px; }
	.result b { font-size: 28px; margin-top: 8px; }
	.result p { color: var(--fg2); }
</style>
