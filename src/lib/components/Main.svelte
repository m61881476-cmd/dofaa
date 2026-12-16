<!-- الشاشة الرئيسية: فوق (قايمة · سَنَد ووَنَس · بروفايلك)، المحتوى، خانة الكتابة، والتابات -->
<script lang="ts">
	import Character from './Character.svelte';
	import Chat from './Chat.svelte';
	import Composer from './Composer.svelte';
	import TabBar from './TabBar.svelte';
	import Rank from './Rank.svelte';
	import Soon from './Soon.svelte';
	import Sheet from './Sheet.svelte';
	import { app } from '#lib/app.svelte.ts';
	import { firstName } from '#lib/store.ts';
	import { trackViewport } from '#lib/viewport.ts';
	import { clearBadgeOnReturn } from '#lib/notify.ts';

	let chat: Chat | undefined = $state();
	let menu = $state(false);
	let toast = $state('');
	let theme = $state(typeof localStorage !== 'undefined' ? localStorage.getItem('dofaa:theme') ?? '' : '');
	const say = (t: string) => { toast = t; setTimeout(() => (toast = ''), 2600); };

	$effect(() => {
		const a = trackViewport();
		const b = clearBadgeOnReturn();
		return () => { a(); b(); };
	});
	$effect(() => {
		const r = document.documentElement;
		if (theme) r.dataset.theme = theme; else delete r.dataset.theme;
		try { localStorage.setItem('dofaa:theme', theme); } catch {}
	});
</script>

<div class="main" data-tab={app.tab}>
	<header>
		<button class="hb me" onclick={() => (menu = true)} aria-label="بروفايلك">{firstName(app.name)[0] ?? '؟'}</button>
		<div class="duo">
			<div class="faces">
				<span class="face" class:front={app.speaker === 'sanad'}><Character who="sanad" size={36} mood={app.speaker === 'sanad' ? app.mood : 'idle'} /></span>
				<span class="face" class:front={app.speaker === 'wanas'}><Character who="wanas" size={32} mood={app.speaker === 'wanas' ? app.mood : 'idle'} /></span>
			</div>
			{#key app.status}{#if app.status}<span class="status pop">{app.status}</span>{/if}{/key}
		</div>
		<button class="hb" onclick={() => (menu = true)} aria-label="القايمة">
			<svg width="20" height="20" viewBox="0 0 20 20"><path d="M3.5 6h13M3.5 10h13M3.5 14h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
		</button>
	</header>

	<section class="content">
		{#if app.tab === 'chat'}<Chat bind:this={chat} />
		{:else if app.tab === 'study'}<Soon who="sanad" title="المذاكرة" text="المراجعات النهائية لكل مادة، والأسئلة والامتحانات والبطاقات. هنذاكرها مع بعض حتة حتة 📚" />
		{:else if app.tab === 'lectures'}<Soon who="sanad" title="محاضراتي" text="هتدوس على المايك في المحاضرة، وأنا أكتب اللي الدكتور بيقوله. وكل محاضرة هيبقى ليها ملخص وامتحان 🎙️" />
		{:else}<Rank />{/if}
	</section>

	<footer>
		{#if app.tab === 'chat'}
			<Composer onsend={(t) => chat?.send(t)} onrecord={() => say('تسجيل المحاضرة نازل في التحديث الجاي 🎙️')} onplus={() => say('إضافة صور وملفات قريبًا 📎')} />
		{/if}
		<div class="tabwrap"><TabBar /></div>
	</footer>

	{#if toast}<div class="toast pop" role="status">{toast}</div>{/if}
</div>

<Sheet bind:open={menu} title="الإعدادات">
	<div class="group">
		<div class="item"><span>الاسم</span><b>{app.name}</b></div>
		<div class="item"><span>الشكل</span>
			<div class="seg">
				{#each [['', 'تلقائي'], ['light', 'فاتح'], ['dark', 'غامق']] as [v, l]}<button class:on={theme === v} onclick={() => (theme = v)}>{l}</button>{/each}
			</div>
		</div>
	</div>
	<div class="group">
		<button class="item" onclick={() => { menu = false; app.replayOnboarding(); }}><span>شوف أول فتحة تاني</span><i>‹</i></button>
		<button class="item" onclick={() => { menu = false; app.stage = 'gate'; }}><span>غيّر اسمك</span><i>‹</i></button>
	</div>
	<p class="ver">دُفعة · نسخة 0.1</p>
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
	.status { font-size: 12px; padding: 3px 10px; border-radius: 99px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); color: var(--fg2); }
	.content { flex: 1; min-height: 0; }
	footer { display: grid; gap: 10px; padding-bottom: calc(var(--safe-b) + 6px); }
	.tabwrap { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 400ms var(--spring), opacity 300ms; }
	.tabwrap > :global(*) { overflow: hidden; }
	/* وإنت بتكتب: التابات بتختفي والخانة تقعد على الكيبورد على طول */
	:global(html[data-kb]) .tabwrap { grid-template-rows: 0fr; opacity: 0; }
	:global(html[data-kb]) footer { padding-bottom: 8px; }
	.toast { position: fixed; left: 50%; top: calc(var(--safe-t) + 70px); translate: -50% 0; z-index: 30; padding: 10px 16px; border-radius: 99px; background: var(--glass); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); box-shadow: var(--shadow), 0 0 0 0.5px var(--sep); font-size: 14px; white-space: nowrap; }
	.group { border-radius: 14px; background: var(--bg2); overflow: hidden; margin-bottom: 14px; }
	.item { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 13px 16px; min-height: 50px; text-align: start; }
	.item + .item { border-top: 0.5px solid var(--sep); }
	.item b { font-weight: 500; color: var(--fg2); }
	.item i { font-style: normal; color: var(--fg3); font-size: 20px; }
	.seg { display: flex; padding: 2px; border-radius: 9px; background: var(--fill); }
	.seg button { padding: 5px 12px; border-radius: 7px; font-size: 14px; transition: background 300ms; }
	.seg button.on { background: var(--bg2); box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15); font-weight: 600; }
	.ver { text-align: center; color: var(--fg3); font-size: 12px; }
</style>
