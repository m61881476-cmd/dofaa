<!-- شكرًا: سَنَد بلبسه الجديد (المحامي والمحاسب والمهندس والبطل) بيشكرك على الترم، وبيسألك رأيك وتقييمك وتبعته لمحمد على واتساب بنفسك.
     وتحت: سَنَد ودُفعة بالأرقام (اللي التطبيق يقدر يعدّه فعلًا) وفيديو تطور نسخ سَنَد. -->
<script lang="ts">
	import Character from './Character.svelte';
	import { asset } from '$app/paths';
	import { app } from '#lib/app.svelte.ts';
	import { xp, levelOf } from '#lib/xp.svelte.ts';
	import { SUBJECTS, forTrack } from '#lib/finals.ts';
	import { EXAMS } from '#lib/exams/acc-a.ts';
	import { MOHAMED_WA } from '#lib/lectures.svelte.ts';
	import { firstName } from '#lib/store.ts';
	import { nowMs } from '#lib/clock.ts';
	let { onclose }: { onclose: () => void } = $props();
	const WHO = ['lawyer', 'accountant', 'engineer', 'hero'] as const;
	const NAMES = ['المحامي', 'المحاسب', 'المهندس', 'البطل'];
	let rate = $state(0);
	let acc = $state('');
	let note = $state('');
	/* أرقام حقيقية: سجل تحديثات مذاكِر ودُفعة لحد 22/12، والباقي بيتعد من التطبيق نفسه */
	const UPDATES = 269, VERSIONS = 8, FIRST = Date.parse('2026-11-05T00:00:00+02:00');
	const days = Math.max(1, Math.round((nowMs() - FIRST) / 86_400_000));
	const items = $derived(SUBJECTS.flatMap((s) => forTrack(s.items, app.track)));
	const ready = $derived(SUBJECTS.filter((s) => forTrack(s.items, app.track).length).length);
	const qs = $derived(items.filter((i) => i.kind === 'quiz' && EXAMS[i.file]).reduce((n, i) => n + EXAMS[i.file].parts.reduce((m, p) => m + p.qs.length, 0), 0));
	const lv = $derived(levelOf(xp.xp));
	function send() {
		const n = firstName(app.name);
		const t = `رأيي في سَنَد ودُفعة${n ? ` (${n}${app.track === 'ext' ? '، انتساب' : app.track === 'reg' ? '، انتظام' : ''})` : ''}:\n⭐ تقييمي: ${rate || '؟'}/10\n🎯 التوقعات والامتحانات: ${acc || '—'}${note.trim() ? `\n💬 ${note.trim()}` : ''}`;
		open(`https://wa.me/${MOHAMED_WA}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
	}
	$effect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onclose(); addEventListener('keydown', k); app.viewing = true; return () => { removeEventListener('keydown', k); app.viewing = false; }; });
</script>

<div class="ty" role="dialog" aria-label="شكرًا">
	<button class="x" onclick={onclose} aria-label="قفل"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>
	<div class="in">
		<div class="crew">
			{#each WHO as w, i (w)}
				<div class="m" style="--i:{i}"><Character who={w} size={64} mood="happy" /><small>{NAMES[i]}</small></div>
			{/each}
		</div>
		<h1>شكرًا إنك معانا الترم ده{firstName(app.name) ? ` يا ${firstName(app.name)}` : ''} 🤍</h1>
		<p class="msg">من أول نسخة في 5 نوفمبر لحد النهارده، سَنَد كبر معاك نسخة ورا نسخة. توقعات كتير طلعت قريبة جدًا من الامتحانات، وده بفضل إنك ذاكرت وجرّبت وقلتلنا رأيك. واللي جاي أحلى، فمحتاجين رأيك بصراحة.</p>

		<section class="box">
			<h2>تقيّم سَنَد ودُفعة كام من 10؟</h2>
			<div class="rate">{#each Array.from({ length: 10 }, (_, i) => i + 1) as n (n)}<button class:on={rate === n} class:lit={rate >= n} onclick={() => (rate = n)}>{n}</button>{/each}</div>
			<h2>التوقعات والامتحانات كانت دقيقة؟</h2>
			<div class="chips">{#each ['دقيقة جدًا 🎯', 'قريبة', 'مش أوي'] as c (c)}<button class:on={acc === c} onclick={() => (acc = c)}>{c}</button>{/each}</div>
			<textarea bind:value={note} rows="2" placeholder="عايز نزوّد إيه؟ أو أي حاجة تقولها (اختياري)"></textarea>
			<button class="send" disabled={!rate} onclick={send}>💬 ابعت رأيك لمحمد على واتساب</button>
			<small class="hint">هيفتح واتساب برسالتك جاهزة، وإنت اللي تدوس إرسال.</small>
		</section>

		<h2 class="h">سَنَد ودُفعة بالأرقام</h2>
		<div class="grid">
			<div><b>{UPDATES}+</b><small>تحديث في المشوار</small></div>
			<div><b>{VERSIONS}</b><small>نسخ من سَنَد</small></div>
			<div><b>{days}</b><small>يوم من أول نسخة</small></div>
			<div><b>{ready}/6</b><small>مواد ليها مراجعة هنا</small></div>
			<div><b>{items.length}</b><small>مراجعة وامتحان لشعبتك</small></div>
			<div><b>{qs}</b><small>سؤال بالشرح</small></div>
		</div>
		<h2 class="h">إنت بالأرقام</h2>
		<div class="grid">
			<div><b>{xp.xp}</b><small>XP · {lv.cur.emoji} {lv.cur.name}</small></div>
			<div><b>🔥 {xp.liveStreak}</b><small>أيام ورا بعض</small></div>
			<div><b>✅ {xp.done.length}</b><small>حاجة خلصتها</small></div>
		</div>

		<h2 class="h">تطور سَنَد 🎬</h2>
		<!-- svelte-ignore a11y_media_has_caption -->
		<video src={asset('video/sanad-evolution.mp4')} poster={asset('video/sanad-evolution.jpg')} controls playsinline preload="none"></video>
		<button class="done" onclick={onclose}>يلا نكمّل مذاكرة</button>
	</div>
</div>

<style>
	.ty { position: fixed; inset: 0; z-index: 60; overflow-y: auto; background: radial-gradient(120% 60% at 50% 0%, #3a2a22, #121012 60%); color: #fff; animation: fin 500ms ease both; -webkit-overflow-scrolling: touch; }
	@keyframes fin { from { opacity: 0; } }
	.x { position: fixed; top: calc(var(--safe-t) + 12px); inset-inline-start: 14px; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, 0.14); color: #fff; z-index: 2; }
	.in { max-width: 560px; margin: 0 auto; padding: calc(var(--safe-t) + 58px) 18px calc(var(--safe-b) + 32px); text-align: center; }
	.crew { display: flex; justify-content: center; gap: 10px; }
	.m { display: grid; justify-items: center; gap: 4px; animation: pop 700ms var(--bounce) both; animation-delay: calc(var(--i) * 140ms + 200ms); }
	@keyframes pop { from { transform: translateY(30px) scale(0.6); opacity: 0; } }
	.m small { font-size: 11.5px; color: rgba(255, 255, 255, 0.7); font-weight: 600; }
	h1 { font-size: 27px; line-height: 1.35; margin: 18px 0 10px; }
	.msg { color: rgba(255, 255, 255, 0.82); font-size: 16px; line-height: 1.85; margin: 0 0 18px; }
	.box { background: rgba(255, 255, 255, 0.07); border-radius: 22px; padding: 14px; text-align: start; box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.12); }
	.box h2 { font-size: 15.5px; margin: 4px 2px 10px; }
	.rate { display: grid; grid-template-columns: repeat(10, 1fr); gap: 4px; margin-bottom: 14px; }
	.rate button { aspect-ratio: 1; border-radius: 10px; background: rgba(255, 255, 255, 0.1); color: #fff; font-weight: 700; font-size: 14px; transition: background 200ms, transform 300ms var(--bounce); }
	.rate .lit { background: #e26c34; }
	.rate .on { transform: scale(1.15); }
	.chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
	.chips button { padding: 7px 14px; border-radius: 99px; background: rgba(255, 255, 255, 0.1); color: #fff; font-size: 14px; font-weight: 600; }
	.chips .on { background: #fff; color: #121012; }
	textarea { width: 100%; box-sizing: border-box; border: 0; border-radius: 14px; padding: 10px 12px; background: rgba(255, 255, 255, 0.1); color: #fff; font: inherit; font-size: 15px; resize: none; margin-bottom: 12px; }
	textarea::placeholder { color: rgba(255, 255, 255, 0.5); }
	.send { width: 100%; padding: 14px; border-radius: 16px; background: #25d366; color: #fff; font-weight: 700; font-size: 16px; }
	.send:disabled { opacity: 0.45; }
	.hint { display: block; text-align: center; color: rgba(255, 255, 255, 0.55); font-size: 12.5px; margin-top: 8px; }
	.h { font-size: 18px; margin: 24px 0 10px; text-align: start; }
	.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
	.grid div { background: rgba(255, 255, 255, 0.07); border-radius: 16px; padding: 12px 6px; display: grid; gap: 2px; }
	.grid b { font-size: 21px; font-variant-numeric: tabular-nums; }
	.grid small { font-size: 12px; color: rgba(255, 255, 255, 0.65); line-height: 1.4; }
	video { width: 100%; max-width: 340px; aspect-ratio: 9 / 16; border-radius: 18px; background: #000; display: block; margin: 0 auto; }
	.done { margin-top: 22px; width: 100%; padding: 14px; border-radius: 16px; background: #fff; color: #121012; font-weight: 700; font-size: 16px; }
</style>
