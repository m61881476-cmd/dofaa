<!-- أول فتحة: 7 شاشات. شرطة تقدم فوق، سهم رجوع، «تخطي»، وزرار واحد تحت. -->
<script lang="ts">
	import Clock from './Clock.svelte';
	import Privacy from './Privacy.svelte';
	import Lecture from './Lecture.svelte';
	import Connect from './Connect.svelte';
	import Notify from './Notify.svelte';
	import Done from './Done.svelte';
	import { ask, state as nState, type NotifyState } from '#lib/notify.ts';
	import { app } from '#lib/app.svelte.ts';

	const SLIDES = [
		{ h: 'دُفعة معاك 24 ساعة', p: 'بتلخّصلك وبتمتحنك وبتفكّرك، وأي حاجة مهمة بتستنى موافقتك.' },
		{ h: 'بياناتك عندك', p: 'كل حاجة متخزنة على موبايلك، وإنت اللي بتقرر تبعت إيه.' },
		{ h: 'سجّل المحاضرة، وسيب الباقي علينا', p: 'دوس على المايك في المحاضرة، وسَنَد يكتب اللي الدكتور بيقوله وهو بيتقال.' },
		{ h: 'ملخص وامتحان لكل محاضرة', p: 'ابعت المحاضرة لمحمد بدوسة، ويرجعلك ملخصها وامتحان عليها.' },
		{ h: 'اربط دُفعة بحاجاتك', p: 'دوس «اربط»: مواعيد الامتحانات تدخل تقويمك، وتبعت لمحمد على واتساب بدوسة.' },
		{ h: 'هنفكّرك قبل ما تنسى', p: 'امتحان اتنقل، محاضرة النهارده، سلسلتك هتضيع… هيوصلك إشعار على موبايلك.' }
	];
	let step = $state(0);
	let dir = $state(1);
	let busy = $state(false);
	let ns = $state<NotifyState>('default');
	$effect(() => { void step; ns = nState(); });

	const go = (n: number) => { dir = n > step ? 1 : -1; step = n; };
	const next = () => go(step + 1);
	async function allow() {
		busy = true;
		try { ns = await ask(); } finally { busy = false; }
		next();
	}
</script>

{#if step < SLIDES.length}
	<div class="ob">
		<header>
			<button class="back" class:hide={step === 0} onclick={() => go(step - 1)} aria-label="رجوع">
				<svg width="20" height="20" viewBox="0 0 20 20"><path d="M7.5 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
			</button>
			<div class="bars" aria-label="الخطوة {step + 1} من {SLIDES.length}">
				{#each SLIDES as _, i}<i class:on={i === step} class:past={i < step}></i>{/each}
			</div>
			<button class="skip" onclick={() => go(SLIDES.length)}>تخطي</button>
		</header>

		{#key step}
			<main class="slide" style="--dir:{dir}">
				<h1 class="rise">{SLIDES[step].h}</h1>
				<p class="sub rise" style="--i:1">{SLIDES[step].p}</p>
				<div class="art">
					{#if step === 0}<Clock />
					{:else if step === 1}<Privacy />
					{:else if step === 2}<Lecture part={1} />
					{:else if step === 3}<Lecture part={2} />
					{:else if step === 4}<Connect />
					{:else}<Notify />{/if}
				</div>
			</main>
		{/key}

		<footer>
			{#if step === 5}
				{#if ns === 'install-first'}
					<p class="fine">عشان الإشعارات توصلك على الآيفون: دوس <b>مشاركة</b> <span class="sh">⎋</span> وبعدين <b>إضافة إلى الشاشة الرئيسية</b>، وافتح دُفعة من هناك.</p>
					<button class="btn-main" onclick={next}>فهمت</button>
				{:else if ns === 'default'}
					<button class="btn-main" onclick={allow} disabled={busy}>{#if busy}<i class="spin"></i>{/if}شغّل الإشعارات</button>
					<button class="btn-ghost" onclick={next}>مش دلوقتي</button>
				{:else}
					{#if ns === 'denied'}<p class="fine">الإشعارات مقفولة من إعدادات الموبايل، وتقدر تفتحها من هناك في أي وقت.</p>{/if}
					<button class="btn-main" onclick={next}>كمّل</button>
				{/if}
			{:else}
				{#if step === 4}<p class="fine">مش بندخل على أي حساب ليك، ولا بنبعت حاجة من غير ما تدوس إنت.</p>{/if}
				<button class="btn-main" onclick={next}>{step === 4 ? 'كمّل' : 'التالي'}</button>
			{/if}
		</footer>
	</div>
{:else}
	<Done onfinish={() => app.finishOnboarding()} />
{/if}

<style>
	.ob { position: fixed; inset: 0; display: flex; flex-direction: column; padding: calc(var(--safe-t) + 10px) 20px calc(var(--safe-b) + 14px); background: var(--bg); }
	header { display: grid; grid-template-columns: 44px 1fr 44px; align-items: center; height: 44px; }
	.back { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); transition: opacity 300ms, transform 400ms var(--bounce); }
	.back.hide { opacity: 0; pointer-events: none; transform: scale(0.6); }
	.bars { display: flex; gap: 5px; justify-content: center; }
	.bars i { width: 20px; height: 3.5px; border-radius: 3px; background: var(--fill); transition: background 400ms, width 500ms var(--spring); }
	.bars i.past { background: var(--fg3); }
	.bars i.on { background: var(--fg); width: 30px; }
	.skip { font-size: 14px; color: var(--fg2); justify-self: end; }
	.slide { flex: 1; display: flex; flex-direction: column; align-items: center; text-align: center; padding-top: 22px; overflow: hidden auto; animation: sl var(--spring-d) var(--spring) both; }
	@keyframes sl { from { transform: translateX(calc(var(--dir) * -40px)); opacity: 0; } }
	h1 { margin: 0; font-size: clamp(26px, 7.4vw, 32px); line-height: 1.25; font-weight: 700; letter-spacing: -0.3px; max-width: 340px; }
	.sub { margin: 10px 0 0; color: var(--fg2); font-size: 15.5px; line-height: 1.6; max-width: 330px; }
	.art { width: 100%; max-width: 380px; margin-top: 28px; display: grid; justify-items: center; }
	footer { display: grid; gap: 10px; padding-top: 12px; max-width: 420px; width: 100%; margin: 0 auto; }
	.fine { margin: 0 0 2px; text-align: center; font-size: 12.5px; color: var(--fg2); line-height: 1.6; }
	.sh { display: inline-block; transform: rotate(-90deg); }
	.spin { width: 15px; height: 15px; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--btn-ink) 30%, transparent); border-top-color: var(--btn-ink); animation: sp 800ms linear infinite; }
	@keyframes sp { to { transform: rotate(360deg); } }
</style>
