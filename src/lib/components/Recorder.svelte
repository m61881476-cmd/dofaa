<!-- تسجيل المحاضرة: تختار المادة، وسَنَد بيكتب اللي الدكتور بيقوله وهو بيتقال، وبعدها تبعتها لمحمد -->
<script lang="ts">
	import Character from './Character.svelte';
	import { lectures, type Lecture } from '#lib/lectures.svelte.ts';
	import { SUBJECTS, nextExam } from '#lib/finals.ts';
	import { app } from '#lib/app.svelte.ts';
	import { xp } from '#lib/xp.svelte.ts';
	import { firstName } from '#lib/store.ts';
	import * as notify from '#lib/notify.ts';

	let { onclose }: { onclose: () => void } = $props();
	let step = $state<'pick' | 'rec' | 'after'>('pick');
	let subject = $state(nextExam()?.short ?? SUBJECTS[0].short);
	let saved = $state<Lecture | null>(null);
	let box: HTMLDivElement | undefined = $state();

	const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
	const words = $derived((lectures.finalText + ' ' + lectures.interim).trim().split(/\s+/).filter(Boolean).length);

	function start() {
		if (lectures.start()) { step = 'rec'; app.status = 'سَنَد بيكتب المحاضرة…'; app.speaker = 'sanad'; }
	}
	function stop() {
		lectures.stop();
		const wait = setInterval(() => {
			if (lectures.recording) return;
			clearInterval(wait);
			app.status = '';
			const text = lectures.finalText.trim();
			if (text) {
				saved = lectures.add(subject, text);
				xp.add(30, 'سجّلت محاضرة', 'rec');
			}
			step = 'after';
		}, 150);
	}
	function cancel() { lectures.cancel(); app.status = ''; onclose(); }

	async function send(wait: boolean) {
		if (!saved) return;
		const ok = await lectures.sendToMohamed(saved, app.name);
		if (!ok) return;
		lectures.set(saved.id, { status: wait ? 'waiting' : 'sent' });
		xp.add(20, 'بعت المحاضرة لمحمد', 'sent');
		const n = firstName(app.name);
		app.queue.push(wait
			? { who: 'sanad', text: `تمام${n ? ' يا ' + n : ''} 🙌 محاضرة ${saved.subject} اتبعتت لمحمد (كودها ${saved.id}). أول ما ينزّل ملخصها وامتحانها هبعتلك «محاضرتك جاهزة» 🔔`, reaction: undefined }
			: { who: 'sanad', text: `اتبعتت لمحمد ✅ محاضرة ${saved.subject} بكودها ${saved.id}، وهتلاقيها في «محاضراتي».` });
		if (wait && notify.state() === 'default') notify.ask(n).catch(() => {});
		app.tab = 'chat';
		onclose();
	}
	function keep() {
		if (saved) app.queue.push({ who: 'sanad', text: `حفظتلك محاضرة ${saved.subject} في «محاضراتي» 📁 ابعتها لمحمد وقت ما تحب.` });
		onclose();
	}
	$effect(() => { void lectures.interim; void lectures.finalText; box?.scrollTo({ top: box.scrollHeight, behavior: 'smooth' }); });
	$effect(() => () => { if (lectures.recording) lectures.cancel(); });
</script>

<div class="rec" role="dialog" aria-label="تسجيل المحاضرة">
	<header>
		<button class="x" onclick={step === 'rec' ? cancel : onclose} aria-label="قفل">
			<svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
		</button>
		<b>{step === 'pick' ? 'تسجيل محاضرة' : step === 'rec' ? `محاضرة ${subject}` : 'المحاضرة خلصت'}</b>
		<span class="x ghost"></span>
	</header>

	{#if step === 'pick'}
		<div class="pick">
			<span class="who pop"><Character who="sanad" size={92} mood="happy" /></span>
			<h2 class="rise" style="--i:1">محاضرة إيه النهارده؟</h2>
			<p class="rise" style="--i:2">حط الموبايل قريب من الدكتور، وأنا هكتب كل كلمة بيقولها وهي بتتقال ✍️</p>
			<div class="chips rise" style="--i:3">
				{#each SUBJECTS as s}<button class:on={subject === s.short} onclick={() => (subject = s.short)}>{s.emoji} {s.short}</button>{/each}
			</div>
			{#if lectures.error}<p class="err pop">{lectures.error}</p>{/if}
			<p class="hint rise" style="--i:4">🔒 الكتابة الحية بتشتغل بخدمة الكلام في المتصفح (Google أو Apple)، فمحتاجة نت. الكلام بيتحفظ على موبايلك بس، ومش بيروح لمحمد غير لما تدوس «ابعت».</p>
		</div>
		<div class="foot"><button class="btn-main" onclick={start}>🎙️ ابدأ التسجيل</button></div>
	{:else if step === 'rec'}
		<div class="live">
			<div class="meta"><span class="dot"></span>بيسجّل · <b dir="ltr">{mmss(lectures.seconds)}</b> · {words} كلمة</div>
			<div class="text" bind:this={box}>
				{#if !lectures.finalText && !lectures.interim}<p class="wait">سامعك… ابدأ يا دكتور 👂</p>{/if}
				<p>{lectures.finalText} <span class="interim">{lectures.interim}</span><i class="caret"></i></p>
			</div>
			{#if lectures.error}<p class="err">{lectures.error}</p>{/if}
		</div>
		<div class="foot">
			<div class="wave" aria-hidden="true">{#each Array(28) as _, j}<i style="--j:{j}"></i>{/each}</div>
			<button class="stop" onclick={stop} aria-label="وقّف التسجيل"><i></i></button>
		</div>
	{:else}
		<div class="pick">
			{#if saved}
				<span class="who pop"><Character who="sanad" size={84} mood="happy" /></span>
				<h2 class="rise" style="--i:1">كتبتلك {saved.text.split(/\s+/).length} كلمة ✍️</h2>
				<p class="rise" style="--i:2">ابعتها لمحمد يعملك منها ملخص وامتحان، أو استنى وأنا أبلغك أول ما تجهز.</p>
				<div class="preview rise" style="--i:3">{saved.text.slice(0, 280)}{saved.text.length > 280 ? '…' : ''}</div>
			{:else}
				<span class="who pop"><Character who="sanad" size={84} mood="think" /></span>
				<h2>مسمعتش كلام 😅</h2>
				<p>جرّب تقرّب الموبايل من الدكتور، واتأكد إن النت شغال.</p>
			{/if}
		</div>
		<div class="foot col">
			{#if saved}
				<button class="btn-main" onclick={() => send(false)}>📤 ابعت لمحمد <span class="rec-tag">مستحسن</span></button>
				<button class="btn-ghost" onclick={() => send(true)}>🔔 ابعت واستنى الملخص</button>
				<button class="link" onclick={keep}>احفظها بس</button>
			{:else}
				<button class="btn-main" onclick={() => (step = 'pick')}>جرّب تاني</button>
			{/if}
		</div>
	{/if}
</div>

<style>
	.rec { position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column; background: var(--bg); animation: vin var(--spring-d) var(--spring) both; }
	@keyframes vin { from { transform: translateY(100%); } }
	header { display: flex; align-items: center; justify-content: space-between; padding: calc(var(--safe-t) + 8px) 12px 8px; }
	.x { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); }
	.ghost { background: none; }
	.pick { flex: 1; overflow-y: auto; display: flex; flex-direction: column; align-items: center; text-align: center; padding: 12px 22px; }
	.who { width: 120px; height: 120px; border-radius: 34px; background: var(--bg2); display: grid; place-items: end center; overflow: hidden; box-shadow: 0 0 0 0.5px var(--sep), var(--shadow); }
	h2 { font-size: 24px; margin: 18px 0 6px; }
	p { color: var(--fg2); margin: 0 0 14px; line-height: 1.6; }
	.chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 6px 0 16px; }
	.chips button { padding: 8px 14px; border-radius: 99px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); font-size: 15px; transition: transform 400ms var(--bounce), background 250ms, color 250ms; }
	.chips button.on { background: var(--btn); color: var(--btn-ink); transform: scale(1.06); }
	.hint { font-size: 12.5px; color: var(--fg3); }
	.err { color: var(--red); font-size: 14px; }
	.foot { padding: 10px 16px calc(var(--safe-b) + 14px); display: grid; justify-items: center; gap: 10px; }
	.foot.col { justify-items: stretch; }
	.rec-tag { font-size: 11px; padding: 2px 7px; border-radius: 99px; background: var(--green); color: #fff; }
	.link { color: var(--fg2); padding: 8px; font-size: 15px; }
	.live { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 0 18px; }
	.meta { display: flex; align-items: center; gap: 6px; justify-content: center; color: var(--fg2); font-size: 14px; }
	.dot { width: 9px; height: 9px; border-radius: 50%; background: var(--red); animation: bl 1.2s ease-in-out infinite; }
	@keyframes bl { 50% { opacity: 0.3; } }
	.text { flex: 1; overflow-y: auto; margin-top: 14px; font-size: 21px; line-height: 1.75; }
	.text p { color: var(--fg); margin: 0; }
	.text .wait { color: var(--fg3); }
	.interim { color: var(--fg3); }
	.caret { display: inline-block; width: 2px; height: 1.1em; vertical-align: -0.15em; margin-inline-start: 2px; background: var(--accent); animation: bl 900ms steps(2) infinite; }
	.wave { display: flex; align-items: center; gap: 3px; height: 34px; }
	.wave i { width: 3px; height: 100%; border-radius: 2px; background: var(--fg2); animation: wv 800ms ease-in-out infinite alternate; animation-delay: calc(var(--j) * -71ms); }
	@keyframes wv { from { transform: scaleY(0.15); } to { transform: scaleY(1); } }
	.stop { width: 72px; height: 72px; border-radius: 50%; display: grid; place-items: center; box-shadow: inset 0 0 0 4px var(--fg3); transition: transform 300ms var(--snap); }
	.stop:active { transform: scale(0.92); }
	.stop i { width: 28px; height: 28px; border-radius: 7px; background: var(--red); }
	.preview { width: 100%; text-align: start; padding: 12px 14px; border-radius: var(--r); background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); color: var(--fg2); font-size: 14.5px; line-height: 1.7; }
</style>
