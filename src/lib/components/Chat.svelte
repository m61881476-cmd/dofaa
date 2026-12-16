<!-- المحادثة: رسالتك، ورياكشن من سَنَد أو وَنَس عليها، و«بيكتب…»، والرد بيظهر كلمة كلمة -->
<script lang="ts">
	import Character from './Character.svelte';
	import { reply, welcome, typingMs, type Who, type Reply } from '#lib/chat.ts';
	import { app } from '#lib/app.svelte.ts';
	import { firstName, load, save } from '#lib/store.ts';

	type Msg = { id: number; who: 'me' | Who; text: string; words?: number; reaction?: { who: Who; emoji: string } };
	const NAMES: Record<Who, string> = { sanad: 'سَنَد', wanas: 'وَنَس' };
	let msgs = $state<Msg[]>(load<Msg[]>('chat', []));
	let typing = $state<Who | null>(null);
	let list: HTMLDivElement;
	let id = msgs.reduce((m, x) => Math.max(m, x.id), 0);
	const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
	const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	const persist = () => save('chat', msgs.slice(-80).map((m) => ({ ...m, words: undefined })));

	function bottom(smooth = true) {
		requestAnimationFrame(() => list?.scrollTo({ top: list.scrollHeight, behavior: smooth && !reduce() ? 'smooth' : 'auto' }));
	}

	async function say(r: Reply) {
		typing = r.who;
		app.speaker = r.who;
		app.status = `${NAMES[r.who]} بيكتب…`;
		bottom();
		await sleep(typingMs(r.text));
		typing = null;
		const m: Msg = { id: ++id, who: r.who, text: r.text, words: 0 };
		msgs.push(m);
		const n = r.text.split(' ').length;
		const msg = msgs[msgs.length - 1];
		/* الرد بيظهر كلمة كلمة */
		for (let i = 1; i <= n; i++) { msg.words = i; if (i % 3 === 0) bottom(false); await sleep(reduce() ? 0 : 28); }
		msg.words = undefined;
		app.status = '';
		bottom();
		persist();
	}

	export async function send(text: string) {
		const me: Msg = { id: ++id, who: 'me', text };
		msgs.push(me);
		bottom();
		const r = reply(text, firstName(app.name));
		if (r.reaction) {
			await sleep(450);
			const m = msgs.find((x) => x.id === me.id);
			if (m) m.reaction = r.reaction;
			app.speaker = r.reaction.who;
			app.mood = 'happy';
			setTimeout(() => (app.mood = 'idle'), 1800);
		}
		await sleep(250);
		await say(r);
	}

	$effect(() => {
		bottom(false);
		if (msgs.length) return;
		(async () => { await sleep(500); for (const w of welcome(firstName(app.name))) await say(w); })();
	});
	const shown = (m: Msg) => (m.words == null ? m.text : m.text.split(' ').slice(0, m.words).join(' '));
</script>

<div class="list" bind:this={list} aria-live="polite">
	{#each msgs as m (m.id)}
		<div class="row {m.who === 'me' ? 'me' : 'bot'}">
			{#if m.who !== 'me'}<span class="av"><Character who={m.who} size={26} still /></span>{/if}
			<div class="bubble">
				{shown(m)}
				{#if m.reaction}
					<span class="react" title="{NAMES[m.reaction.who]}">{m.reaction.emoji}</span>
				{/if}
			</div>
		</div>
	{/each}
	{#if typing}
		<div class="row bot">
			<span class="av"><Character who={typing} size={26} still /></span>
			<div class="bubble dots" aria-label="{NAMES[typing]} بيكتب"><i></i><i></i><i></i></div>
		</div>
	{/if}
</div>

<style>
	.list { height: 100%; overflow-y: auto; overscroll-behavior: contain; padding: 12px 14px 16px; display: flex; flex-direction: column; gap: 10px; -webkit-overflow-scrolling: touch; }
	.list > :first-child { margin-top: auto; }
	.row { display: flex; gap: 8px; align-items: flex-end; animation: msg 520ms var(--spring) both; }
	@keyframes msg { from { opacity: 0; transform: translateY(14px) scale(0.97); } }
	/* في العربي: رسايل الطالب شمال، وسَنَد ووَنَس يمين */
	.row.me { align-self: flex-end; max-width: 82%; }
	.row.bot { align-self: flex-start; max-width: 88%; }
	.av { width: 30px; height: 30px; border-radius: 50%; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); display: grid; place-items: center; overflow: hidden; flex: none; padding-top: 6px; }
	.bubble { position: relative; padding: 10px 14px; border-radius: 20px; font-size: 16px; line-height: 1.6; white-space: pre-wrap; word-break: break-word; }
	.bot .bubble { background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); border-end-start-radius: 6px; }
	.me .bubble { background: var(--fill); border-end-end-radius: 6px; }
	.react { position: absolute; bottom: -12px; inset-inline-start: -8px; min-width: 28px; height: 26px; padding: 0 5px; border-radius: 99px; display: grid; place-items: center; font-size: 15px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep), 0 4px 10px -4px rgba(0, 0, 0, 0.3); animation: rx 700ms var(--bounce) both; }
	@keyframes rx { from { transform: scale(0) rotate(-25deg); opacity: 0; } }
	.me:has(.react) { margin-bottom: 10px; }
	.dots { display: flex; gap: 4px; padding: 14px 16px; }
	.dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--fg3); animation: dt 1.1s ease-in-out infinite; }
	.dots i:nth-child(2) { animation-delay: 0.15s; } .dots i:nth-child(3) { animation-delay: 0.3s; }
	@keyframes dt { 0%, 60%, 100% { transform: translateY(0); opacity: 0.5; } 30% { transform: translateY(-5px); opacity: 1; } }
</style>
