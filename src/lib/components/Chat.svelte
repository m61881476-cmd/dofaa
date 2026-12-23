<!-- المحادثة: رسالتك ورياكشن عليها، وسَنَد أو وَنَس «بيفكر» بخطوات زي Claude، والرد بيظهر كلمة كلمة،
     وتحته زراير وأسئلة مرتبطة. وكل شخصية ليها لونها وأسلوبها. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import Character from './Character.svelte';
	import Think from './Think.svelte';
	import { welcome, typingMs, start, parts, plain, THINK_LINES, type Who, type Reply, type Action, type Step } from '#lib/chat.ts';
	import { xp, levelOf } from '#lib/xp.svelte.ts';
	import { app } from '#lib/app.svelte.ts';
	import { lectures } from '#lib/lectures.svelte.ts';
	import { firstName, loadSession, saveSession, load, save } from '#lib/store.ts';
	import { voice } from '#lib/voice.svelte.ts';
	import BriefCard from './BriefCard.svelte';
	import Stage from './Stage.svelte';
	import type { SceneId } from '#lib/px/stage.ts';
	import Sticker from './Sticker.svelte';
	import type { StickerId } from '#lib/px/stickers.ts';
	import * as notify from '#lib/notify.ts';
	import type { Card, Bullet } from '#lib/brief.ts';
	import { closed, close, isClosed } from '#lib/gone.ts';
	import { nextLook } from '#lib/scenes.ts';
	import { answer, type Block } from '#lib/ask.ts';
	import { now } from '#lib/clock.ts';
	import { fileUrl } from '#lib/url.ts';
	import { shareWa } from '#lib/share.ts';

	const readFile = async (f: string): Promise<Block[]> => { const r = await fetch(fileUrl(f)); if (!r.ok) throw new Error(String(r.status)); return r.json(); };

	type Msg = {
		id: number; who: 'me' | Who; text: string; words?: number; sticker?: StickerId;
		reaction?: { who: Who; emoji: string };
		actions?: Reply['actions']; follow?: string[];
		think?: Step[]; thinkSecs?: number; thinking?: boolean;
		action?: { to: Action; label: string }; /* من نسخة قديمة */
		st?: 'sending' | 'seen';
		/** كارت رسالة (بعد الامتحان أو الجديد)، وfresh = لسه واصل دلوقتي (بيترسم وفوقه «جديد») */
		card?: Card; fresh?: boolean;
	};
	const NAMES: Record<Who, string> = { sanad: 'سَنَد', wanas: 'وَنَس' };
	let msgs = $state<Msg[]>(loadSession<Msg[]>('chat', []).map((m) => ({ ...m, actions: m.actions ?? (m.action ? [m.action] : undefined), thinking: false })));
	let typing = $state<Who | null>(null);
	let list: HTMLDivElement;
	let id = msgs.reduce((m, x) => Math.max(m, x.id), 0);
	/* المشهد مكانه في المحادثة: فوق خالص، أو بعد آخر كلام قديم عشان يبان أول ما تفتح */
	let looked = $state(false);
	$effect.pre(() => { if (app.scene && app.sceneAfter < 0) { app.sceneAfter = untrack(() => (talked ? id : 0)); looked = false; } });
	const sceneTop = $derived(!msgs.some((m) => m.id === app.sceneAfter));
	const change = () => { if (app.scene) { app.scene = nextLook(app.scene); looked = true; } };
	const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
	const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	const persist = () => saveSession('chat', msgs.slice(-80).map((m) => ({ ...m, words: undefined, thinking: undefined, fresh: undefined })));

	/* أول ما تفتح: الكارت اللي فوق هو المهم، فمابننزلش تحت غير لما تبدأ تتكلم */
	let talked = msgs.some((m) => m.who === 'me');
	function bottom(smooth = true) {
		if (!talked) return;
		requestAnimationFrame(() => list?.scrollTo({ top: list.scrollHeight, behavior: smooth && !reduce() ? 'smooth' : 'auto' }));
	}

	async function stream(msg: Msg) {
		const n = plain(msg.text).split(/\s+/).length;
		for (let i = 1; i <= n; i++) { msg.words = i; if (i % 4 === 0) bottom(false); await sleep(reduce() ? 0 : msg.who === 'wanas' ? 22 : 30); }
		msg.words = undefined;
	}

	/** سطر الحالة فوق بيتغير وهو بيفكر: «بيفكر…» ← «Looking something up…» ← … */
	function cycle(who: Who) {
		let k = 0;
		const put = () => (app.status = `${NAMES[who]} · ${THINK_LINES[who][k++ % THINK_LINES[who].length]}`);
		put();
		const t = setInterval(put, 1300);
		return () => clearInterval(t);
	}

	async function say(r: Reply) {
		const talk = voiceTurn && voice.phase !== 'off';
		if ((talk || !app.thinkOn) && r.think) r = { ...r, think: undefined };
		app.speaker = r.who;
		if (r.sticker === 'cash') app.play('wallet');
		if (r.think?.length) {
			/* 3 نقط الأول، وبعدين بيفكر (الخطوات بتبان)، وبعدين الرد بيتكتب تحتها */
			typing = r.who;
			bottom();
			await sleep(reduce() ? 0 : 520);
			typing = null;
			const stopCycle = cycle(r.who);
			app.mood = 'think';
			msgs.push({ id: ++id, who: r.who, text: r.text, words: 0, sticker: r.sticker, think: r.think, thinking: true, actions: r.actions, follow: r.follow });
			const msg = msgs[msgs.length - 1];
			bottom();
			await new Promise<void>((res) => { thinkDone.set(msg.id, (s) => { msg.thinkSecs = s; msg.thinking = false; res(); }); });
			stopCycle();
			app.mood = 'idle';
			app.status = `${NAMES[r.who]} ${r.who === 'wanas' ? 'بتكتب' : 'بيكتب'}…`;
			await stream(msg);
		} else {
			typing = r.who;
			const stopCycle = cycle(r.who);
			bottom();
			await sleep(talk ? 900 : Math.max(700, typingMs(plain(r.text))));
			stopCycle();
			app.status = `${NAMES[r.who]} ${r.who === 'wanas' ? 'بتكتب' : 'بيكتب'}…`;
			typing = null;
			msgs.push({ id: ++id, who: r.who, text: r.text, words: 0, sticker: r.sticker, actions: r.actions, follow: r.follow });
			/* في المكالمة: الرد بيتكتب وبيتقري بصوت في نفس الوقت */
			const sp = talk ? voice.speak(r.text, r.who) : null;
			await stream(msgs[msgs.length - 1]);
			await sp;
		}
		app.status = '';
		bottom();
		persist();
		if (r.then) {
			/* تسليم: الشخصية التانية بتاخد الكلام */
			await sleep(450);
			app.speaker = r.then.who;
			app.status = `${NAMES[r.then.who]} ${r.then.who === 'wanas' ? 'بتكمّل' : 'بيكمّل'}…`;
			await sleep(500);
			await say(r.then);
		}
	}
	const thinkDone = new Map<number, (s: number) => void>();

	let busy = $state(false);
	/* الرد على كلام اتقال بالصوت بيتقري بصوت. رسايل تانية (ترحيب، جديد) بتتكتب بس */
	let voiceTurn = false;
	export async function send(text: string) {
		while (busy) await sleep(120);
		busy = true; talked = true; app.talked = true;
		voiceTurn = voice.phase !== 'off';
		const me: Msg = { id: ++id, who: 'me', text, st: 'sending' };
		msgs.push(me);
		bottom();
		await sleep(reduce() ? 0 : 650);
		const mine = msgs.find((x) => x.id === me.id);
		if (mine) mine.st = 'seen';
		const r = await answer(text, { now: now(), name: firstName(app.name), xp: xp.xp, level: levelOf(xp.xp).cur.name, streak: xp.liveStreak, track: app.track, lectures: lectures.list.length }, readFile);
		if (r.reaction) {
			await sleep(450);
			const m = msgs.find((x) => x.id === me.id);
			if (m) m.reaction = r.reaction;
			app.speaker = r.reaction.who;
			app.mood = 'happy';
			setTimeout(() => (app.mood = 'idle'), 1800);
		}
		await sleep(300);
		await say(r);
		voiceTurn = false;
		busy = false;
	}

	function act(to: Action) {
		if (to === 'record') app.recorder = true;
		else if (to.startsWith('item:')) { app.openItem = to.slice(5); app.tab = 'study'; }
		else if (to === 'wa:plan' || to === 'wa:essay') shareWa(to.slice(3) as 'plan' | 'essay', app.track, now());
		else if (to === 'profile') app.profile = true;
		else if (to === 'menu') app.menu = true;
		else if (to === 'track:reg' || to === 'track:ext') {
			app.setTrack(to === 'track:reg' ? 'reg' : 'ext');
			app.queue.push({ who: 'sanad', text: `تمام ✓ سجلتك <b>${to === 'track:reg' ? 'انتظام' : 'انتساب'}</b>، وكل إجاباتي هتبقى على مسارك. اسألني تاني 👇`, follow: start(now()).slice(0, 3) });
		} else app.tab = to as 'study' | 'lectures';
	}

	/* رسايل جاية من برا الشات (بعد التسجيل، أو محاضرة جهزت، أو تغيير المسار) */
	$effect(() => {
		if (!app.queue.length || typing || busy) return;
		const r = app.queue.shift()!;
		busy = true; talked = true;
		say(r).then(() => (busy = false));
	});
	/* كروت الرسايل (بعد الامتحان، الجديد): 3 نقط صغيرين وبعدين الكارت كله مرة واحدة */
	$effect(() => {
		if (!app.cards.length || typing || busy) return;
		const c = app.cards.shift()!;
		if (isClosed(c.id) || msgs.some((m) => m.card?.id === c.id)) return;
		busy = true;
		(async () => {
			typing = 'sanad'; bottom();
			await sleep(reduce() ? 0 : 650);
			typing = null;
			msgs.push({ id: ++id, who: 'sanad', text: '', card: c, fresh: true });
			bottom(); persist();
			busy = false;
		})();
	});
	function openB(b: Bullet) {
		if (b.item) { app.openItem = b.item; app.tab = 'study'; }
		else if (b.ask) send(b.ask);
		else if (b.tab) app.tab = b.tab;
	}
	/* × بيقفل الكارت خالص: مابيرجعش تاني، حتى لو حالته اتغيرت (gone.ts) */
	let hidden = $state(closed());
	const freshFocus = $derived(!!app.focus && !load<string[]>('focusSeen', []).includes(app.focus.id));
	$effect(() => { const f = app.focus; if (f) setTimeout(() => save('focusSeen', [...load<string[]>('focusSeen', []), f.id].slice(-30)), 1500); });
	function hideFocus() { if (!app.focus) return; hidden = close(app.focus.id); }
	async function bellFocus() { await notify.ask(firstName(app.name)); if (app.focus) app.focus = { ...app.focus, ask: false }; }
	function dropCard(mid: number) { const k = msgs.findIndex((m) => m.id === mid); if (k < 0) return; const c = msgs[k].card; if (c) hidden = close(c.id); msgs.splice(k, 1); persist(); }
	async function bell(m: Msg) {
		const r = await notify.ask(firstName(app.name));
		if (m.card) m.card = { ...m.card, ask: false };
		persist();
		if (r === 'granted') navigator.serviceWorker?.ready.then((x) => (x as ServiceWorkerRegistration & { periodicSync?: { register: (t: string, o: { minInterval: number }) => Promise<void> } }).periodicSync?.register('dofaa-updates', { minInterval: 12 * 3600_000 })).catch(() => {});
	}
	/* أسئلة من القايمة */
	$effect(() => {
		const q = app.ask;
		if (!q || busy) return;
		app.ask = '';
		send(q);
	});

	$effect(() => {
		bottom(false);
		if (msgs.length) return;
		busy = true;
		(async () => { await sleep(400); for (const w of welcome(firstName(app.name), now())) await say(w); busy = false; })();
	});

	/** الكلام لحد الكلمة اللي وصلها، بقطعه العريضة */
	function shown(m: Msg) {
		const ps = parts(m.text);
		if (m.words == null) return ps;
		let left = m.words;
		const out: { t: string; b: boolean }[] = [];
		for (const p of ps) {
			if (left <= 0) break;
			const ws = p.t.split(/(\s+)/);
			let take = '';
			for (const w of ws) { if (left <= 0) break; take += w; if (w.trim()) left--; }
			out.push({ t: take, b: p.b });
		}
		return out;
	}
	const last = $derived(msgs[msgs.length - 1]);
	const lastMe = $derived(msgs.findLast((x) => x.who === 'me')?.id);
	const chips = $derived(!last ? start(now()) : last.who === 'me' ? [] : last.follow?.length ? last.follow : start(now()));
	/* أول رسالة في كل مجموعة بتاخد اسم الشخصية فوقها */
	const firstOf = (i: number) => i === 0 || msgs[i - 1].who !== msgs[i].who || !!msgs[i - 1].card;
</script>

{#snippet stage(s: SceneId)}<div class="stage"><Stage id={s} line={!looked} onnext={change} /></div>{/snippet}
<div class="list" bind:this={list} aria-live="polite">
	{#if app.scene && sceneTop}{@render stage(app.scene)}{/if}
	{#if app.focus && !isClosed(app.focus.id, hidden)}
		<div class="cardrow pin"><BriefCard card={app.focus} fresh={freshFocus} onopen={openB} onclose={hideFocus} onnotify={() => bellFocus()} done={xp.done} /></div>
	{/if}
	{#each msgs as m, i (m.id)}
		{#if m.card}
			<div class="cardrow"><BriefCard card={m.card} fresh={m.fresh} onopen={openB} onclose={() => dropCard(m.id)} onnotify={() => bell(m)} /></div>
		{:else}
		<div class="row {m.who === 'me' ? 'me' : 'bot ' + m.who}">
			{#if m.who !== 'me'}<span class="av"><Character who={m.who} size={26} still /></span>{/if}
			<div class="col">
				{#if m.who !== 'me' && firstOf(i)}<span class="name">{NAMES[m.who]}</span>{/if}
				{#if m.think && m.who !== 'me'}
					<Think who={m.who} steps={m.think} live={m.thinking} secs={m.thinkSecs ?? 2} ondone={(s) => thinkDone.get(m.id)?.(s)} ontick={() => bottom()} />
				{/if}
				{#if !m.thinking}
					<div class="say" class:side={m.sticker && plain(m.text).length < 90}>
					{#if m.sticker}<Sticker id={m.sticker} />{/if}
					<div class="bubble">
						{#each shown(m) as p}{#if p.b}<b>{p.t}</b>{:else}{p.t}{/if}{/each}
						{#if m.reaction}<span class="react" title={NAMES[m.reaction.who]}>{m.reaction.emoji}</span>{/if}
					</div>
					</div>
					{#if m.who === 'me' && m.id === lastMe}{#key m.st}<span class="seen" class:on={m.st !== 'sending'}><i></i>{m.st === 'sending' ? 'Sending…' : 'Seen'}</span>{/key}{/if}
					{#if m.actions?.length && m.words == null}
						<div class="acts">{#each m.actions as a, k}<button class="act pop" style="--i:{k}" onclick={() => act(a.to)}>{a.label}</button>{/each}</div>
					{/if}
				{/if}
			</div>
		</div>
		{/if}
		{#if app.scene && m.id === app.sceneAfter}{@render stage(app.scene)}{/if}
	{/each}
	{#if typing}
		<div class="row bot {typing}">
			<span class="av"><Character who={typing} size={26} still /></span>
			<div class="bubble dots" aria-label="{NAMES[typing]} بيكتب"><i></i><i></i><i></i></div>
		</div>
	{/if}
	{#if !typing && !busy && chips.length}
		<div class="sugg">
			{#each chips as q, k (q)}<button class="pop" style="--i:{k}" onclick={() => send(q)}>{q}</button>{/each}
			<button class="pop more" style="--i:{chips.length}" onclick={() => (app.menu = true)}>☰ كل الأسئلة</button>
		</div>
	{/if}
</div>

<style>
	.list { height: 100%; overflow-y: auto; overscroll-behavior: contain; padding: 12px 16px 16px; display: flex; flex-direction: column; gap: 14px; -webkit-overflow-scrolling: touch; scroll-padding-bottom: 16px; }
	.list > :first-child { margin-top: auto; }
	/* دخول هادي: طلوع صغير وظهور، من غير نطّ */
	.row { display: flex; gap: 10px; align-items: flex-start; animation: msg 380ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
	@keyframes msg { from { opacity: 0; transform: translateY(8px); } }
	/* رسالتك فقاعة على الشمال بتطلع من خانة الكتابة، وسَنَد ووَنَس كلام عادي من غير فقاعة (أنضف وأسهل في القراية) */
	.row.me { align-self: flex-end; max-width: 84%; transform-origin: 0% 100%; animation: sent 460ms cubic-bezier(0.2, 0.9, 0.25, 1) both; }
	@keyframes sent { 0% { opacity: 0; transform: translate(4px, 28px) scale(0.8); } 50% { opacity: 1; } }
	.row.bot { align-self: stretch; max-width: 100%; flex-direction: row; }
	.bot .col { align-items: flex-start; flex: 1; }
	.col { display: flex; flex-direction: column; align-items: flex-start; min-width: 0; }
	.say { display: contents; }
	.say.side { display: flex; align-items: center; gap: 12px; }
	.stage { flex: none; display: block; width: 100%; border-radius: 24px; overflow: hidden; box-shadow: 0 0 0 0.5px var(--sep), 0 14px 30px -18px rgba(0, 0, 0, 0.6); }
	.name { font-size: 13px; font-weight: 600; margin: 5px 0 2px; color: var(--fg2); }
	.av { width: 30px; height: 30px; border-radius: 50%; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); display: grid; place-items: center; overflow: hidden; flex: none; padding-top: 6px; }
	.wanas .av { background: color-mix(in srgb, #F2B694 30%, var(--bg2)); }
	/* أول رسالة في المجموعة بس فيها الصورة، والباقي مكانها فاضي عشان الكلام يفضل على خط واحد */
	.row.bot:not(:has(.name)) .av { visibility: hidden; height: 0; }
	.bubble { position: relative; padding: 10px 15px; border-radius: 22px; font-size: 16.5px; line-height: 1.75; white-space: pre-wrap; word-break: break-word; }
	.bubble b { font-weight: 700; }
	.bot .bubble { padding: 0; background: none; border-radius: 0; }
	.me .col { align-items: flex-end; }
	.me .bubble { background: var(--fill); border-end-end-radius: 8px; }
	.react { position: absolute; bottom: -12px; inset-inline-end: -8px; min-width: 28px; height: 26px; padding: 0 5px; border-radius: 99px; display: grid; place-items: center; font-size: 15px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep), 0 4px 10px -4px rgba(0, 0, 0, 0.3); animation: rx 700ms var(--bounce) both; }
	@keyframes rx { from { transform: scale(0) rotate(-25deg); opacity: 0; } }
	.me:has(.react) { margin-bottom: 10px; }
	.acts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
	.act { padding: 8px 14px; border-radius: 99px; background: var(--btn); color: var(--btn-ink); font-size: 14.5px; font-weight: 600; transition: transform 300ms var(--snap); }
	.act:active { transform: scale(0.95); }
	.sugg { display: flex; gap: 8px; overflow-x: auto; margin: 0 -14px; padding: 4px 14px; scrollbar-width: none; flex: none; }
	.sugg::-webkit-scrollbar { display: none; }
	.sugg button { flex: none; padding: 8px 13px; border-radius: 99px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); font-size: 14px; white-space: nowrap; transition: transform 300ms var(--snap); }
	.sugg button:active { transform: scale(0.94); }
	.sugg .more { background: var(--fill); box-shadow: none; }
	.dots { display: flex; gap: 4px; padding: 12px 2px; }
	.cardrow { display: flex; flex-direction: column; gap: 6px; }
	.dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--fg3); animation: dt 1.1s ease-in-out infinite; }
	.dots i:nth-child(2) { animation-delay: 0.15s; } .dots i:nth-child(3) { animation-delay: 0.3s; }
	@keyframes dt { 0%, 60%, 100% { transform: translateY(0); opacity: 0.5; } 30% { transform: translateY(-5px); opacity: 1; } }
	.seen { align-self: flex-end; display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--fg2); margin: 3px 6px 0; animation: fade 300ms both; direction: ltr; }
	.seen i { width: 6px; height: 6px; border-radius: 50%; background: var(--fg3); }
	.seen.on i { background: #f08a4b; box-shadow: 0 0 0 3px color-mix(in srgb, #f08a4b 22%, transparent); animation: rx 500ms var(--bounce) both; }
	@keyframes fade { from { opacity: 0; } }
</style>
