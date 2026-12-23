<!-- الشاشة الرئيسية: فوق (قايمة · سَنَد ووَنَس · بروفايلك)، المحتوى، خانة الكتابة، والتابات -->
<script lang="ts">
	import { untrack } from 'svelte';
	import Character from './Character.svelte';
	import Chat from './Chat.svelte';
	import Composer from './Composer.svelte';
	import TabBar from './TabBar.svelte';
	import Rank from './Rank.svelte';
	import Study from './Study.svelte';
	import Lectures from './Lectures.svelte';
	import Recorder from './Recorder.svelte';
	import Gain from './Gain.svelte';
	import Profile from './Profile.svelte';
	import { lectures } from '#lib/lectures.svelte.ts';
	import { xp, type Gift as GiftT } from '#lib/xp.svelte.ts';
	import type { Update } from '#lib/updates.ts';
	import { asset } from '$app/paths';
	import * as notify from '#lib/notify.ts';
	import Sheet from './Sheet.svelte';
	import { app } from '#lib/app.svelte.ts';
	import { firstName } from '#lib/store.ts';
	import { menu } from '#lib/chat.ts';
	import { trackViewport } from '#lib/viewport.ts';
	import { clearBadgeOnReturn } from '#lib/notify.ts';
	import { fresh, headline, pending } from '#lib/updates.ts';
	import { findItem, SUBJECTS } from '#lib/finals.ts';
	import { examCard, focusCard, newsCard, notice, endsAt, notified, markNotified, saveName } from '#lib/brief.ts';
	import { load, save } from '#lib/store.ts';
	import { isClosed } from '#lib/gone.ts';
	import { now as clock, nowMs } from '#lib/clock.ts';
	import { examToday, hoursLeft } from '#lib/plan.ts';
	import Settings from './Settings.svelte';
	import WhatsNew from './WhatsNew.svelte';
	import Launch from './Launch.svelte';
	import Gift from './Gift.svelte';
	import Thanks from './Thanks.svelte';
	import Switch from './Switch.svelte';
	import { seasonNow } from '#lib/season.ts';
	import Trial from './Trial.svelte';
	import { sceneFor, LINES } from '#lib/scenes.ts';
	import type { SceneId } from '#lib/px/stage.ts';
	import { current as curSubject } from '#lib/brief.ts';
	import Pull from './Pull.svelte';
	import VoiceOrb from './VoiceOrb.svelte';
	import { voice } from '#lib/voice.svelte.ts';

	let chat: Chat | undefined = $state();
	const menuGroups = $derived.by(() => { void app.menu; return menu(clock()); });
	let openG = $state(0);
	let toast = $state('');
	let area = $state<HTMLElement>(), reload = async () => {};
	/** السحب لتحت: بيجيب الجديد فعلًا، ولو مفيش نت بيقول */
	async function refresh() {
		const ok = await fetch(asset('data/focus.json'), { cache: 'no-store' }).then((r) => r.ok).catch(() => false);
		if (!ok) return say('مفيش نت دلوقتي، جرّب كمان شوية');
		await reload();
		navigator.serviceWorker?.getRegistration().then((r) => r?.update()).catch(() => {});
	}
	let settings = $state(false);
	/* الهدية بتستنى لحد ما الشاشة تفضى: مش في نص امتحان ولا مكالمة ولا شيت مفتوح */
	let giftNow = $state<GiftT | null>(null);
	$effect(() => {
		if (giftNow || !xp.gift || app.viewing || app.whatsNew.length || app.launch || app.recorder || app.profile || app.menu || voice.phase !== 'off') return;
		const t = setTimeout(() => (giftNow = xp.gift), 1100);
		return () => clearTimeout(t);
	});
	/* شاشة الشكر: بتظهر مرة واحدة لوحدها لما الشاشة تفضى (بعد الجديد والإطلاق)، وبعد كده من كارت «شكرًا» في المذاكرة. ?thanks بيعرضها للتجربة */
	$effect(() => {
		if (load<boolean>('thanks1', false) || app.thanks || app.viewing || app.whatsNew.length || app.launch || app.recorder || app.profile || app.menu || giftNow || voice.phase !== 'off') return;
		const t = setTimeout(() => { app.thanks = true; save('thanks1', true); }, 1800);
		return () => clearTimeout(t);
	});
	$effect(() => { if (new URLSearchParams(location.search).has('thanks')) app.thanks = true; });
	/* المادة الجاية: الساعة 12 بعد كل امتحان دُفعة بيقلب عليها، وكارتها بيظهر مرة واحدة أول ما الشاشة تفضى. ?season=law|mkt|stat|eco|end للتجربة */
	let switchId = $state('');
	$effect(() => { const q = new URLSearchParams(location.search).get('season'); if (q) switchId = q; });
	$effect(() => {
		const check = () => {
			if (switchId || app.viewing || app.whatsNew.length || app.launch || app.recorder || app.profile || app.menu || app.thanks || giftNow || voice.phase !== 'off') return;
			const id = seasonNow(nowMs()); if (!id) return;
			const seen = load<string[]>('seasonSeen', []); if (seen.includes(id)) return;
			save('seasonSeen', [...seen, id]); switchId = id;
		};
		const t = setTimeout(check, 2600), iv = setInterval(check, 30_000);
		return () => { clearTimeout(t); clearInterval(iv); };
	});
	/* مشهد كل ما التطبيق يتفتح، على حسب الوقت. أول مرة بينزلوا بالباراشوت. ?scene=tea للتجربة */
	let prep = $state(false);
	const last = load<number>('lastVisit', 0), day0 = (x: number) => new Date(x).setHours(0, 0, 0, 0), gap = last ? Math.round((day0(nowMs()) - day0(last)) / 86_400_000) : 0;
	$effect(() => {
		const q = new URLSearchParams(location.search).get('scene') as SceneId | null, p = prep;
		untrack(() => { if (q && q in LINES) app.show(q); else { const s = sceneFor(clock(), { first: !last, gap, prep: p }); if (s !== app.scene) app.show(s); } });
		save('lastVisit', nowMs());
	});
	let trial = $state(false);
	const free = $derived(!(app.viewing || app.whatsNew.length || app.launch || app.recorder || app.profile || app.menu || app.thanks || giftNow || switchId || trial || voice.phase !== 'off'));
	/* رسايل بستيكر، واحدة بس في الفتحة: مادة نزلت (مرة لكل مادة)، أو شاي قبل مذاكرة الليل (مرة في الليلة) */
	let landed = $state('');
	let sent = false;
	$effect(() => {
		if (sent || !free || app.tab !== 'chat') return;
		const l = landed;
		const t = setTimeout(() => {
			const h = clock().getHours(), s = curSubject(nowMs()), day = clock().toDateString();
			if (app.talked || examToday(clock())) return;
			if (l && s?.id === l && !load<string[]>('landed', []).includes(l)) {
				sent = true; save('landed', [...load<string[]>('landed', []), l]);
				app.queue.push({ who: 'sanad', text: `<b>${s.short} نزل كله</b> ${s.emoji}\nالمراجعة والخطة والمحاكاة مستنيينك في المذاكرة.`, actions: [{ to: 'study', label: `${s.emoji} افتح ${s.short}` }],
					then: { who: 'wanas', sticker: 'heart', text: 'وعلى فكرة، إحنا حابين إنك بتحب دُفعة 💗', follow: [`خطة ${s.short}`, 'امتحنّي'] } });
			} else if (h >= 19 && h < 23 && s && load<string>('teaDay', '') !== day) {
				sent = true; save('teaDay', day);
				app.queue.push({ who: 'wanas', sticker: 'tea', text: 'اشرب شاي ويلا نذاكر سوا 🤍', follow: [`خطة ${s.short}`, 'امتحنّي', 'فاضل كام يوم؟'] });
			}
		}, 7000);
		return () => clearTimeout(t);
	});
	/* نهاية التجربة المجانية: مقفولة لحد ما trialEnd يتحط في focus.json. مرة في اليوم، ومش يوم امتحان */
	$effect(() => { if (new URLSearchParams(location.search).has('trial')) trial = true; });
	/* ?gift و ?launch بيعرضوا المشهدين للتجربة */
	$effect(() => {
		const q = new URLSearchParams(location.search);
		if (q.has('gift')) giftNow = { level: 1 };
		if (q.has('launch')) fetch(asset('data/updates.json'), { cache: 'no-store' }).then((r) => r.json()).then((d) => { app.launch = d.items.find((u: Update) => u.big) ?? null; }).catch(() => {});
	});
	/* الصوت بيقفل لو سبت الشات */
	$effect(() => { if (app.tab !== 'chat' && voice.phase !== 'off') voice.stop(); });
	let theme = $state(typeof localStorage !== 'undefined' ? localStorage.getItem('dofaa:theme') ?? '' : '');
	const say = (t: string) => { toast = t; setTimeout(() => (toast = ''), 2600); };

	$effect(() => {
		const a = trackViewport();
		const b = clearBadgeOnReturn();
		return () => { a(); b(); };
	});
	/* تحديث لوحده: أول ما نسخة جديدة تنزل، التطبيق بيقلب عليها ويقولك */
	$effect(() => {
		if (!('serviceWorker' in navigator)) return;
		const sw = navigator.serviceWorker;
		const had = !!sw.controller;
		let done = false;
		const swap = () => { if (had && !done) { done = true; try { sessionStorage.setItem('dofaa:updated', '1'); } catch {} location.reload(); } };
		const up = () => sw.getRegistration().then((r) => r?.update()).catch(() => {});
		const vis = () => { if (!document.hidden) up(); };
		sw.addEventListener('controllerchange', swap);
		document.addEventListener('visibilitychange', vis);
		up();
		try { if (sessionStorage.getItem('dofaa:updated')) { sessionStorage.removeItem('dofaa:updated'); setTimeout(() => say('دُفعة اتحدّثت ✨ فيه حاجات جديدة'), 900); } } catch {}
		return () => { sw.removeEventListener('controllerchange', swap); document.removeEventListener('visibilitychange', vis); };
	});
	/* المحادثة بتبدأ من جديد لو خرجت من التطبيق ورجعت بعد نص ساعة (ولو قفلته خالص بتتمسح لوحدها) */
	$effect(() => {
		let away = 0;
		const vis = () => {
			if (document.hidden) { away = Date.now(); return; }
			if (away && Date.now() - away > 30 * 60_000) { try { sessionStorage.removeItem('dofaa:chat'); } catch {} app.chatKey++; app.show(sceneFor(clock(), { prep })); }
			away = 0;
		};
		document.addEventListener('visibilitychange', vis);
		return () => document.removeEventListener('visibilitychange', vis);
	});
	/* أول مرة: بادج «أول خطوة» */
	$effect(() => { if (!xp.badges.includes('hello')) setTimeout(() => xp.add(10, 'أهلًا بيك في دُفعة', 'hello'), 2500); });
	/* محاضرة جهزت؟ بنشوف لما التطبيق يفتح، وكل ما يرجع قدامك */
	$effect(() => {
		const check = async () => {
			const ready = await lectures.check(asset('data/lectures.json'));
			for (const l of ready) {
				app.queue.push({ who: 'sanad', text: `محاضرتك جاهزة 🎉 ملخص محاضرة ${l.subject} وامتحانها نزلوا. وَنَس مستنياك تمتحنك 🎯`, actions: [{ to: 'lectures', label: '✨ افتح المحاضرة' }], reaction: undefined });
				if (document.hidden) notify.show('محاضرتك جاهزة ✨', `ملخص محاضرة ${l.subject} وامتحانها نزلوا`).catch(() => {});
			}
		};
		/* الجديد في الامتحانات: كارت «جديد في دُفعة» في الشات، ولو التطبيق في الخلفية يجيلك إشعار */
		/* جديد مادة امتحانها خلص مالوش لازمة */
		const current = (u: { item?: string }) => { const f = u.item ? findItem(u.item) : undefined; return !f || new Date(f.s.exam).getTime() + 2 * 3600_000 > nowMs(); };
		const news = async () => {
			/* يوم الامتحان مفيش أخبار: مادة النهارده وبس */
			if (examToday(clock())) return;
			const u = (await fresh(new URL(asset('data/updates.json'), location.href).href).catch(() => [])).filter((x) => !x.big && current(x)); /* الإطلاق ليه الشيت بتاعه */
			const c = newsCard(u);
			if (!c || isClosed(c.id)) return;
			app.cards.push(c);
			if (document.hidden) { const h = headline(u); notify.show(h.title, h.body, u.length).catch(() => {}); }
		};
		/* كارت المادة الحالية فوق الشات: علامتها، وجاهزة ولا بتتجهز (static/data/focus.json)، وبيتقلب لوحده بعد الساعة 12 */
		let ready: Record<string, boolean> = load('focusReady', {});
		const brief = async () => {
			const r = await fetch(new URL(asset('data/focus.json'), location.href).href, { cache: 'no-store' }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
			if (r?.ready) { ready = r.ready; save('focusReady', ready); }
			const cs = curSubject(nowMs()); if (cs) { prep = ready[cs.id] === false; if (ready[cs.id]) landed = cs.id; }
			if (r?.trialEnd && nowMs() > Date.parse(r.trialEnd) && !examToday(clock()) && load<string>('trialDay', '') !== clock().toDateString()) { save('trialDay', clock().toDateString()); trial = true; }
			/* ?at=2026-12-22T12:30 بيعرض الكارت كأن الوقت ده، للتجربة */
			notify.setQuiet(r ? r.notify !== true : null);
			const c = focusCard(firstName(app.name), ready, nowMs(), app.track);
			if (c) c.ask = notify.isStandalone() && notify.state() === 'default';
			app.focus = c;
			if (c?.id.startsWith('after-')) markNotified('done-' + c.id.split('-')[1]);
		};
		const tick = setInterval(brief, 5 * 60_000);
		/* أندرويد: نسجّل الشيك في الخلفية (كل ~12 ساعة) لو الإشعارات مسموحة */
		if (notify.state() === 'granted') navigator.serviceWorker?.ready.then((r) => (r as ServiceWorkerRegistration & { periodicSync?: { register: (t: string, o: { minInterval: number }) => Promise<void> } }).periodicSync?.register('dofaa-updates', { minInterval: 12 * 3600_000 })).catch(() => {});
		if (new URLSearchParams(location.search).get('tab') === 'study') app.tab = 'study';
		/* الإطلاق الكبير بيظهر مرة في كل فتحة (لحد ما تدوس عليه)، وبعده الجديد العادي */
		const later: string[] = [];
		/* شيت الجديد: أول ما التطبيق يفتح، وكل ما ترجعله، لحد ما تدوس «تمام» */
		const sheet = async () => { if (app.whatsNew.length || app.launch) return; const day = examToday(clock()); if (day && hoursLeft(day, clock()) <= 0) return; const p = (await pending(new URL(asset('data/updates.json'), location.href).href).catch(() => [])).filter(current); const big = p.find((u) => u.big && !later.includes(u.id)), rest = p.filter((u) => !u.big); if (app.whatsNew.length || app.launch) return; if (big) { later.push(big.id); app.launch = big; } else if (rest.length && !day) app.whatsNew = rest; };
		untrack(() => { sheet(); check(); news(); brief(); }); // من غير untrack قفل الشيت بيشغّل ده تاني فيرجع يظهر
		reload = async () => { await Promise.all([check(), news(), brief()]); await sheet(); };
		const v = () => { if (!document.hidden) { sheet(); check(); news(); brief(); } };
		document.addEventListener('visibilitychange', v);
		return () => { document.removeEventListener('visibilitychange', v); clearInterval(tick); };
	});
	/* لو التطبيق متثبّت ومفتوح في الخلفية ساعة ما الامتحان يخلص: إشعار على طول.
	   ولما يكون مقفول، الـ service worker بيبعته في الشيك اللي في الخلفية (أندرويد). */
	$effect(() => {
		const nm = firstName(app.name);
		saveName(nm);
		if (!notify.isStandalone()) return;
		const now = Date.now();
		const next = SUBJECTS.map(endsAt).filter((t) => t > now && t - now < 24 * 3600_000).sort((a, b) => a - b)[0];
		if (!next) return;
		const t = setTimeout(async () => {
			if (!document.hidden || notify.state() !== 'granted') return;
			const c = examCard(nm, load<string[]>('briefs', []));
			if (!c || (await notified()).includes(c.id)) return;
			const n = notice(c);
			await notify.show(n.title, n.body).catch(() => {});
			await markNotified(c.id);
		}, next - now + 60_000);
		return () => clearTimeout(t);
	});
	$effect(() => {
		const r = document.documentElement;
		if (theme) r.dataset.theme = theme; else delete r.dataset.theme;
		if (app.calm) r.dataset.calm = ''; else delete r.dataset.calm;
		try { localStorage.setItem('dofaa:theme', theme); } catch {}
	});
</script>

<div class="main" data-tab={app.tab}>
	<header>
		<button class="hb me" onclick={() => (app.profile = true)} aria-label="بروفايلك">{firstName(app.name)[0] ?? '؟'}</button>
		<div class="duo">
			<div class="faces" class:live={!!app.status} class:w={app.speaker === 'wanas'}>
				<span class="face" class:front={app.speaker === 'sanad'}><Character who="sanad" size={36} mood={app.speaker === 'sanad' ? app.mood : 'idle'} /></span>
				<span class="face" class:front={app.speaker === 'wanas'}><Character who="wanas" size={32} mood={app.speaker === 'wanas' ? app.mood : 'idle'} /></span>
			</div>
			{#key app.status}{#if app.status}<span class="status pop" class:w={app.speaker === 'wanas'}><i></i><em>{app.status}</em></span>{/if}{/key}
		</div>
		<button class="hb" onclick={() => (app.menu = true)} aria-label="القايمة">
			<svg width="20" height="20" viewBox="0 0 20 20"><path d="M3.5 6h13M3.5 10h13M3.5 14h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
		</button>
	</header>

	<Pull {area} onrefresh={refresh} />
	<section class="content" bind:this={area}>
		{#if app.tab === 'chat'}{#key app.chatKey}<Chat bind:this={chat} />{/key}
		{:else if app.tab === 'study'}<Study />
		{:else if app.tab === 'lectures'}<Lectures onrecord={() => (app.recorder = true)} />
		{:else}<Rank />{/if}
	</section>

	<footer>
		{#if app.tab === 'chat'}
			{#if voice.phase !== 'off'}<VoiceOrb onend={() => voice.stop()} />{/if}
			<Composer onsend={(t) => chat?.send(t)} onrecord={() => (app.recorder = true)} onplus={() => (app.menu = true)} onvoice={() => voice.start(async (t) => { await chat?.send(t); })} />
		{/if}
		<div class="tabwrap"><TabBar /></div>
	</footer>

	{#if toast}<div class="toast pop" role="status">{toast}</div>{/if}
	<Gain />
</div>

{#if app.recorder}<Recorder onclose={() => (app.recorder = false)} />{/if}
<Profile bind:open={app.profile} />
<Settings bind:open={settings} bind:theme />
<WhatsNew />
<Launch />
{#if switchId}<Switch id={switchId} onclose={() => (switchId = '')} />{/if}
{#if app.thanks}<Thanks onclose={() => { app.thanks = false; save('thanks1', true); }} />{/if}
{#if trial}<Trial onclose={() => (trial = false)} />{/if}
{#if giftNow}<Gift gift={giftNow} onclose={() => { giftNow = null; xp.openGift(); }} />{/if}

<Sheet bind:open={app.menu} title="القايمة">
	<p class="hint">اسأل سَنَد أو وَنَس 👇 دوس على أي سؤال</p>
	{#each menuGroups as g, k (g.t)}
		<div class="qg">
			<button class="qh" onclick={() => (openG = openG === k ? -1 : k)} aria-expanded={openG === k}>
				<span class="qe">{g.e}</span><b>{g.t}</b><small>{g.who === 'wanas' ? 'وَنَس' : 'سَنَد'}</small><i class:up={openG === k}>‹</i>
			</button>
			<div class="qb" class:open={openG === k}><div>
				{#each g.q as q}<button class="qq" onclick={() => { app.menu = false; app.tab = 'chat'; app.ask = q; }}>{q}</button>{/each}
			</div></div>
		</div>
	{/each}
	<div class="group">
		<button class="item" onclick={() => { app.menu = false; settings = true; }}><span>⚙️ الإعدادات</span><i>‹</i></button>
	</div>
	<p class="ver">دُفعة · <span dir="ltr">Ethos 0.7</span></p>
</Sheet>

<style>
	.main { position: fixed; inset: 0; top: var(--vvt, 0px); height: var(--vvh, 100%); display: flex; flex-direction: column; background: var(--bg); }
	header { display: grid; grid-template-columns: 44px 1fr 44px; align-items: start; padding: calc(var(--safe-t) + 8px) 14px 4px; }
	.hb { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); font-weight: 700; transition: transform 300ms var(--snap); }
	.hb:active { transform: scale(0.9); }
	.me { justify-self: end; background: var(--accent); color: #fff; box-shadow: none; }
	.duo { display: grid; justify-items: center; gap: 4px; }
	.faces { display: flex; align-items: flex-end; height: 54px; padding: 4px 12px 0; border-radius: 99px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); overflow: hidden; }
	.face { display: block; transition: transform 500ms var(--bounce), opacity 400ms; opacity: 0.75; transform: scale(0.9); transform-origin: bottom; }
	.face.front { opacity: 1; transform: scale(1.05); }
	.face + .face { margin-inline-start: -4px; }
	/* حالة حيّة زي Claude: حلقة نور بتلف حوالين الكورة، ونقطة بتنبض، والكلام بيلمع */
	.faces { position: relative; isolation: isolate; --c: #d97757; }
	.faces.w { --c: #ff9f7a; }
	.faces::before { content: ''; position: absolute; left: 50%; top: 50%; width: 200%; aspect-ratio: 1; margin: -100% 0 0 -100%; z-index: -1; background: conic-gradient(transparent 0 60%, var(--c) 80%, transparent 100%); opacity: 0; transition: opacity 400ms; will-change: transform; }
	.faces::after { content: ''; position: absolute; inset: 2px; z-index: -1; border-radius: inherit; background: var(--bg2); }
	.faces.live::before { opacity: 1; animation: ring 1.6s linear infinite; }
	/* بتلف بـ transform (خفيف على الموبايل) بدل ما ترسم التدرّج من الأول كل فريم */
	@keyframes ring { to { transform: rotate(360deg); } }
	.status { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; padding: 3px 10px; border-radius: 99px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); color: var(--fg2); --c: #d97757; }
	.status.w { --c: #ff9f7a; }
	.status i { width: 6px; height: 6px; border-radius: 50%; background: var(--c); animation: beat 1s ease-in-out infinite; }
	@keyframes beat { 50% { transform: scale(1.6); opacity: 0.5; } }
	.status em { font-style: normal; background: linear-gradient(90deg, var(--fg2) 40%, var(--fg) 50%, var(--fg2) 60%) 0 0 / 300% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: shim 1.8s linear infinite; }
	@keyframes shim { from { background-position: 100% 0; } to { background-position: 0 0; } }
	@media (prefers-reduced-motion: reduce) { .faces.live::before, .status i, .status em { animation: none; } }
	:global(html[data-lite]) .status em { animation: none; color: var(--fg2); background: none; }
	:global(html[data-lite]) .toast { backdrop-filter: none; -webkit-backdrop-filter: none; background: var(--bg2); }
	.content { flex: 1; min-height: 0; }
	footer { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding-bottom: calc(var(--safe-b) + 6px); }
	.tabwrap { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 400ms var(--spring), opacity 300ms; }
	.tabwrap > :global(*) { overflow: hidden; }
	/* وإنت بتكتب: التابات بتختفي والخانة تقعد على الكيبورد على طول */
	:global(html[data-kb]) .tabwrap { grid-template-rows: 0fr; opacity: 0; }
	:global(html[data-kb]) footer { padding-bottom: 8px; }
	.toast { position: fixed; left: 50%; top: calc(var(--safe-t) + 70px); translate: -50% 0; z-index: 30; padding: 10px 16px; border-radius: 99px; background: var(--glass); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); box-shadow: var(--shadow), 0 0 0 0.5px var(--sep); font-size: 14px; white-space: nowrap; }
	.group { border-radius: 14px; background: var(--bg2); overflow: hidden; margin-bottom: 14px; }
	.item { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 13px 16px; min-height: 50px; text-align: start; }
	.item i { font-style: normal; color: var(--fg3); font-size: 20px; }
	.hint { margin: 0 2px 10px; color: var(--fg2); font-size: 14px; }
	.qg { border-radius: 14px; background: var(--bg2); margin-bottom: 8px; overflow: hidden; }
	.qh { display: flex; align-items: center; gap: 10px; width: 100%; padding: 12px 14px; text-align: start; }
	.qe { width: 32px; height: 32px; border-radius: 9px; background: var(--fill2); display: grid; place-items: center; }
	.qh b { flex: 1; font-weight: 600; }
	.qh small { color: var(--fg3); font-size: 12px; }
	.qh i { font-style: normal; color: var(--fg3); font-size: 20px; transition: transform 400ms var(--spring); }
	.qh i.up { transform: rotate(-90deg); }
	.qb { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 480ms var(--spring); }
	.qb.open { grid-template-rows: 1fr; }
	.qb > div { overflow: hidden; display: flex; flex-wrap: wrap; gap: 6px; padding: 0 12px; }
	.qb.open > div { padding-bottom: 12px; }
	.qq { padding: 7px 12px; border-radius: 99px; background: var(--fill2); font-size: 14px; transition: transform 300ms var(--snap); }
	.qq:active { transform: scale(0.94); }
	.ver { text-align: center; color: var(--fg3); font-size: 12px; }
</style>
