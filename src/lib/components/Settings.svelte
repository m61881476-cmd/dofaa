<!-- الإعدادات: شيت بيطلع من تحت بشكل إعدادات Duet — بحث، سويتشات، المظهر بكروت، عن دُفعة، الخصوصية، الربط، الخروج والمسح.
     الصفحات الفرعية بتدخل بحركة جانبية زي الآيفون. -->
<script lang="ts">
	import { fly, fade } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { app } from '#lib/app.svelte.ts';
	import { xp, levelOf } from '#lib/xp.svelte.ts';
	import { links, LINKS, SOON } from '#lib/links.svelte.ts';
	import { norm } from '#lib/chat.ts';
	import { load, loadSession } from '#lib/store.ts';
	import { fileUrl as asset } from '#lib/url.ts';
	let { open = $bindable(false), theme = $bindable('') }: { open?: boolean; theme?: string } = $props();

	type Page = 'main' | 'links' | 'memory' | 'terms';
	let page = $state<Page>('main');
	let back = $state(false);
	let q = $state('');
	let sure = $state<'' | 'out' | 'all'>('');
	$effect(() => { if (open) { page = 'main'; q = ''; sure = ''; links.sync(); } });
	const go = (p: Page) => { back = p === 'main'; page = p; };
	const show = (...l: string[]) => !q.trim() || l.some((x) => norm(x).includes(norm(q)));
	const VERSION = 'Mawwal 0.7 (2026.12.23)';
	const WA = 'https://wa.me/201206580045?text=' + encodeURIComponent('رأيي في دُفعة: ');
	const lvl = $derived(levelOf(xp.xp).cur.name);
	const NOTIF = $derived(links.st.notif === 'ok' ? 'شغّالة' : 'مقفولة');

	function wipe() {
		if (sure !== 'all') { sure = 'all'; return; }
		try { Object.keys(localStorage).filter((k) => k.startsWith('dofaa:')).forEach((k) => localStorage.removeItem(k)); } catch { /* */ }
		location.reload();
	}
	function out() {
		if (sure !== 'out') { sure = 'out'; return; }
		open = false;
		app.signOut();
	}
	const mem = $derived.by(() => {
		void open;
		const chat = typeof localStorage === 'undefined' ? [] : loadSession<unknown[]>('chat', []);
		return [
			{ k: 'اسمك', v: app.name || '—' },
			{ k: 'المسار', v: app.track === 'reg' ? 'انتظام' : app.track === 'ext' ? 'انتساب' : 'لسه مختارتش' },
			{ k: 'المستوى والنقط', v: `${lvl} · ${xp.xp} XP` },
			{ k: 'البادجات', v: String(xp.badges.length) },
			{ k: 'المحادثة', v: `${chat.length} رسالة` },
			{ k: 'المراجعات اللي خلصتها', v: String(xp.done.length) }
		];
	});
	$effect(() => {
		if (!open) return;
		const k = (e: KeyboardEvent) => e.key === 'Escape' && (page === 'main' ? (open = false) : go('main'));
		addEventListener('keydown', k);
		return () => removeEventListener('keydown', k);
	});
</script>

{#snippet sw(on: boolean, set: (v: boolean) => void, label: string)}
	<button class="sw" class:on role="switch" aria-checked={on} aria-label={label} onclick={() => set(!on)}><i></i></button>
{/snippet}
{#snippet chev()}<i class="chev">‹</i>{/snippet}
{#snippet ext()}<i class="chev ext">↗</i>{/snippet}

{#if open}
	<div class="dim" transition:fade={{ duration: 220 }} onclick={() => (open = false)} role="presentation"></div>
	<div class="set" role="dialog" aria-label="الإعدادات" transition:fly={{ y: 700, duration: 420, easing: cubicOut, opacity: 1 }}>
		<span class="grab"></span>
		{#key page}
			<div class="pg" in:fly={{ x: back ? 60 : -60, duration: 320, easing: cubicOut }}>
				{#if page === 'main'}
					<header><span></span><b>الإعدادات</b><button class="done" onclick={() => (open = false)}>تم</button></header>
					<div class="body">
						<label class="search"><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.7" /><path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /></svg><input bind:value={q} placeholder="دوّر في الإعدادات" /></label>

						{#if show('البروفايل', app.name, 'المستوى', 'نقط')}
							<button class="card me" onclick={() => { open = false; app.profile = true; }}>
								<span class="av">{app.name.trim()[0] ?? '؟'}</span>
								<span class="tx"><b>{app.name || 'من غير اسم'}</b><small>{lvl} · {xp.xp} XP · {xp.badges.length} بادج</small></span>{@render chev()}
							</button>
						{/if}

						{#if show('المحادثة', 'التفكير', 'حركة', 'انيميشن')}
							<div class="card">
								<div class="row tall">
									<span class="ic">💭</span>
									<span class="tx">اعرض تفكير سَنَد ووَنَس<small>لما تقفلها بيردّوا على طول من غير خطوات «بيفكر…».</small></span>
									{@render sw(app.thinkOn, (v) => app.setPref('thinkOn', v), 'اعرض التفكير')}
								</div>
								<div class="row tall">
									<span class="ic">🐢</span>
									<span class="tx">حركة أقل<small>بيهدّي الأنيميشن والحركة في التطبيق كله.</small></span>
									{@render sw(app.calm, (v) => app.setPref('calm', v), 'حركة أقل')}
								</div>
							</div>
						{/if}

						{#if show('الصوت', 'مكالمه', 'مكالمة', 'مايك', 'سرعه', 'سرعة')}
							<h5>الصوت</h5>
							<div class="card">
								<div class="row tall">
									<span class="ic">🔊</span>
									<span class="tx">سَنَد ووَنَس يردّوا بصوت<small>في المكالمة (زرار المايك في خانة الكتابة). لو قفلتها، الرد بيتكتب بس.</small></span>
									{@render sw(app.speakOn, (v) => app.setPref('speakOn', v), 'الرد بصوت')}
								</div>
								<div class="row tall">
									<span class="ic">⚡</span>
									<span class="tx">صوت أسرع<small>لو حاسس إنهم بيتكلموا ببطء.</small></span>
									{@render sw(app.fastVoice, (v) => app.setPref('fastVoice', v), 'صوت أسرع')}
								</div>
							</div>
						{/if}

						{#if show('المظهر', 'فاتح', 'غامق', 'الشكل', 'تلقائي')}
							<h5>المظهر</h5>
							<div class="themes">
								{#each [['light', 'فاتح'], ['dark', 'غامق'], ['', 'زي الموبايل']] as [v, l] (v)}
									<button class="th" class:on={theme === v} onclick={() => (theme = v)}>
										<span class="pv {v || 'sys'}"><i></i><i></i><i class="acc"></i></span>
										<span>{l}</span>
									</button>
								{/each}
							</div>
						{/if}

						{#if show('المسار', 'انتظام', 'انتساب', 'الاسم')}
							<h5>المذاكرة</h5>
							<div class="card">
								<div class="row"><span class="ic">🎓</span><span class="tx">المسار</span>
									<div class="seg">{#each [['reg', 'انتظام'], ['ext', 'انتساب']] as [v, l] (v)}<button class:on={app.track === v} onclick={() => app.setTrack(v as 'reg' | 'ext')}>{l}</button>{/each}</div>
								</div>
								<button class="row" onclick={() => { open = false; app.stage = 'gate'; }}><span class="ic">✏️</span><span class="tx">غيّر اسمك</span><em>{app.name}</em>{@render chev()}</button>
							</div>
						{/if}

						{#if show('عن دفعة', 'مساعده', 'رأيك', 'الشرح', 'الشروط', 'النسخه')}
							<h5>عن دُفعة</h5>
							<div class="card">
								<button class="row" onclick={() => { open = false; app.menu = true; }}><span class="ic">❓</span><span class="tx">ساعدني</span>{@render chev()}</button>
								<a class="row" href={WA} target="_blank" rel="noopener"><span class="ic">✉️</span><span class="tx">ابعت رأيك لمحمد</span>{@render ext()}</a>
								<button class="row" onclick={() => { open = false; app.replayOnboarding(); }}><span class="ic">▶️</span><span class="tx">شوف الشرح تاني</span>{@render chev()}</button>
								<button class="row" onclick={() => go('terms')}><span class="ic">📄</span><span class="tx">الشروط والخصوصية</span>{@render chev()}</button>
								<div class="row"><span class="ic">ⓘ</span><span class="tx">النسخة</span><em dir="ltr">{VERSION}</em></div>
							</div>
						{/if}

						{#if show('الخصوصيه', 'الذاكره', 'الاشعارات', 'الربط', 'واتساب', 'التقويم', 'المايك')}
							<h5>الخصوصية</h5>
							<div class="card">
								<button class="row" onclick={() => go('memory')}><span class="ic">🧠</span><span class="tx">الذاكرة<small>اللي دُفعة فاكره عنك، على موبايلك بس</small></span>{@render chev()}</button>
								<button class="row" onclick={() => go('links')}><span class="ic">🔔</span><span class="tx">الإشعارات</span><em class:on={links.st.notif === 'ok'}>{NOTIF}</em>{@render chev()}</button>
								<button class="row" onclick={() => go('links')}><span class="ic">🔗</span><span class="tx">الربط<small>{LINKS.map((l) => l.t).join(' · ')}</small></span><em>{links.count} من {LINKS.length}</em>{@render chev()}</button>
							</div>
						{/if}

						{#if show('خروج', 'امسح', 'حذف', 'بياناتي')}
							<div class="card">
								<button class="row red" onclick={out}><span class="ic">↩︎</span><span class="tx">{sure === 'out' ? 'متأكد؟ دوس تاني' : 'خروج'}<small>اسمك بيتشال، ونقطك ومذاكرتك بيفضلوا.</small></span></button>
							</div>
							<div class="card">
								<button class="row red" onclick={wipe}><span class="tx">{sure === 'all' ? 'متأكد؟ دوس تاني (مش هترجع)' : 'امسح كل بياناتي'}</span></button>
							</div>
							<p class="fine">بيمسح كل حاجة من على الموبايل ده: الاسم والنقط والبادجات والمحادثة والمحاضرات. مفيش نسخة عندنا عشان ترجعها.</p>
						{/if}
					</div>

				{:else if page === 'links'}
					<header><button class="back" onclick={() => go('main')}>›</button><b></b><span></span></header>
					<div class="body">
						<div class="hero">
							<span class="logo"><img src={asset('icons/icon-192.png')} alt="" width="76" height="76" /></span>
							<b>دُفعة</b>
						</div>
						<h5>اللي دُفعة واصله ليه</h5>
						<div class="card">
							{#each LINKS as r (r.id)}
								{@const s = links.st[r.id]}
								<div class="row tall {s}">
									<span class="ic" style="--c:{r.c}">{r.e}</span>
									<span class="tx">{r.t}{#key links.line[r.id] + s}<small class:pulse={s === 'busy'}>{s === 'ok' ? r.ok : links.line[r.id] || r.d}</small>{/key}</span>
									{#if s === 'ok'}<button class="pill ok" onclick={() => links.unlink(r.id)}>✓ متربط</button>
									{:else if s === 'busy'}<i class="spin"></i>
									{:else}<button class="pill" onclick={() => links.link(r.id)}>{s === 'no' ? 'تاني' : 'اربط'}</button>{/if}
								</div>
							{/each}
						</div>
						<h5 class="sp">مقترح <small>قريبًا</small></h5>
						{#each SOON as m (m.t)}
							<div class="card sug">
								<span class="big">{m.e}</span>
								<span class="tx"><b>{m.t}</b><small>هيتربط بموقع <span dir="ltr">{m.d}</span></small></span>
								<button class="pill" disabled>قريبًا 🔒</button>
							</div>
						{/each}
						<p class="fine">الإشعارات والمايك بيتقفلوا من إعدادات الموبايل نفسه. مش بندخل على أي حساب ليك، ولا بنبعت حاجة من غير ما تدوس إنت.</p>
					</div>

				{:else if page === 'memory'}
					<header><button class="back" onclick={() => go('main')}>› الإعدادات</button><b>الذاكرة</b><span></span></header>
					<div class="body">
						<p class="fine top">ده كل اللي دُفعة فاكره عنك. متخزن على الموبايل ده بس، ومفيش حاجة منه عندنا.</p>
						<div class="card">{#each mem as m (m.k)}<div class="row"><span class="tx">{m.k}</span><em>{m.v}</em></div>{/each}</div>
					</div>

				{:else}
					<header><button class="back" onclick={() => go('main')}>› الإعدادات</button><b>الشروط والخصوصية</b><span></span></header>
					<div class="body">
						<div class="card txt">
							<p>🔒 <b>بياناتك عندك:</b> كل حاجة متخزنة على موبايلك بس. مفيش حسابات ولا باسورد ولا إعلانات ولا تتبّع.</p>
							<p>📤 مفيش حاجة بتطلع من الموبايل غير لما <b>إنت</b> تدوس «ابعت لمحمد».</p>
							<p>📚 المراجعات والامتحانات للمذاكرة الشخصية، ماتتبعش ولا تتنشر.</p>
							<p>🤝 سَنَد ووَنَس بيساعدوك تذاكر، ومش بديل عن المحاضرات والكتاب.</p>
						</div>
					</div>
				{/if}
			</div>
		{/key}
	</div>
{/if}

<style>
	.dim { position: fixed; inset: 0; z-index: 59; background: rgba(0, 0, 0, 0.45); }
	.set { position: fixed; inset: calc(var(--safe-t) + 10px) 0 0; z-index: 60; display: flex; flex-direction: column; background: var(--bg); border-radius: 14px 14px 0 0; overflow: hidden; box-shadow: 0 -8px 30px rgba(0, 0, 0, 0.3); }
	.grab { width: 38px; height: 5px; border-radius: 9px; background: var(--fill); margin: 7px auto 0; flex: none; }
	.pg { flex: 1; min-height: 0; display: flex; flex-direction: column; }
	header { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: 8px 14px 10px; flex: none; }
	header b { font-size: 17px; }
	.done { justify-self: end; padding: 7px 16px; border-radius: 99px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); font: inherit; font-weight: 700; color: var(--fg); }
	.back { justify-self: start; color: var(--accent); font: inherit; font-size: 17px; padding: 4px; }
	.body { flex: 1; overflow-y: auto; padding: 2px 16px calc(var(--safe-b, 0px) + 30px); max-width: 640px; width: 100%; margin: 0 auto; box-sizing: border-box; -webkit-overflow-scrolling: touch; }
	.body > * + * { margin-top: 12px; }
	.search { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 99px; background: var(--fill); color: var(--fg2); }
	.search input { flex: 1; min-width: 0; border: 0; background: none; font: inherit; color: var(--fg); outline: none; }
	h5 { margin: 22px 6px 0 !important; font-size: 14px; font-weight: 600; color: var(--fg2); }
	h5 small { font-weight: 500; margin-inline-start: 6px; padding: 1px 8px; border-radius: 99px; background: var(--fill); }
	h5 + * { margin-top: 8px !important; }
	.card { display: block; border-radius: 16px; background: var(--bg2); overflow: hidden; width: 100%; }
	.row { display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 8px 14px; text-align: start; font: inherit; color: var(--fg); width: 100%; box-sizing: border-box; background: none; text-decoration: none; }
	.row.tall { padding-block: 12px; align-items: flex-start; }
	.row.tall > .sw, .row.tall > .pill, .row.tall > .spin { align-self: center; }
	.card > .row + .row { border-top: 0.5px solid var(--sep); }
	button.row:active, a.row:active { background: var(--fill2); }
	.ic { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px; background: color-mix(in srgb, var(--c, #8e8e93) 16%, transparent); font-size: 16px; flex: none; }
	.tx { flex: 1; display: grid; gap: 2px; min-width: 0; }
	.tx small { font-size: 12.5px; color: var(--fg2); line-height: 1.5; }
	em { font-style: normal; font-size: 14px; color: var(--fg2); white-space: nowrap; }
	em.on { color: var(--green); }
	.chev { font-style: normal; color: var(--fg2); font-size: 20px; line-height: 1; }
	.chev.ext { font-size: 15px; }
	.me { display: flex; align-items: center; gap: 12px; padding: 12px 14px; text-align: start; font: inherit; color: var(--fg); }
	.av { display: grid; place-items: center; width: 50px; height: 50px; border-radius: 50%; background: var(--accent); color: #fff; font-weight: 700; font-size: 21px; flex: none; }
	.me b { font-size: 17px; }
	/* سويتش زي الآيفون */
	.sw { position: relative; width: 51px; height: 31px; border-radius: 99px; background: var(--fill); flex: none; transition: background 250ms; }
	.sw i { position: absolute; top: 2px; inset-inline-start: 2px; width: 27px; height: 27px; border-radius: 50%; background: #fff; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25); transition: inset-inline-start 300ms var(--spring, cubic-bezier(0.2, 0.9, 0.3, 1.2)); }
	.sw.on { background: var(--green); }
	.sw.on i { inset-inline-start: 22px; }
	/* المظهر: 3 كروت بمعاينة */
	.themes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
	.th { display: grid; gap: 6px; padding: 8px; border-radius: 16px; background: var(--bg2); box-shadow: 0 0 0 1px var(--sep); font: inherit; font-size: 14px; color: var(--fg); text-align: start; transition: box-shadow 250ms, transform 200ms; }
	.th:active { transform: scale(0.96); }
	.th.on { box-shadow: 0 0 0 2px var(--fg); }
	.pv { position: relative; display: grid; align-content: center; gap: 6px; height: 78px; padding: 0 12px; border-radius: 10px; background: #f2f2f7; overflow: hidden; }
	.pv.dark { background: #1c1c1e; }
	.pv.sys { background: linear-gradient(135deg, #f2f2f7 50%, #1c1c1e 50%); }
	.pv i { height: 7px; border-radius: 9px; background: #c7c7cc; width: 80%; }
	.pv i + i { width: 55%; }
	.pv.dark i { background: #48484a; }
	.pv .acc { justify-self: end; width: 34% !important; background: #d97757 !important; }
	.seg { display: flex; padding: 2px; border-radius: 9px; background: var(--fill); flex: none; }
	.seg button { padding: 5px 11px; border-radius: 7px; font: inherit; font-size: 13px; color: var(--fg); }
	.seg .on { background: var(--bg2); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15); font-weight: 700; }
	.red, .red .tx { color: #ff453a; }
	.red .tx small { color: var(--fg2); }
	.card > .red:only-child .tx:only-child { text-align: start; }
	.fine { margin: 8px 6px 0 !important; font-size: 12.5px; color: var(--fg2); line-height: 1.6; }
	.fine.top { margin-top: 0 !important; }
	.txt { padding: 14px 16px; display: grid; gap: 10px; line-height: 1.7; }
	.txt p { margin: 0; }
	/* صفحة الربط */
	.hero { display: grid; justify-items: center; gap: 8px; padding: 6px 0 4px; }
	.logo { display: grid; place-items: center; width: 96px; height: 96px; border-radius: 50%; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); animation: bob 3s ease-in-out infinite; }
	.logo img { border-radius: 22px; }
	@keyframes bob { 50% { transform: translateY(-4px); } }
	.hero b { font-size: 22px; }
	.pill { padding: 7px 14px; border-radius: 99px; background: var(--accent); color: #fff; font: inherit; font-weight: 700; font-size: 13.5px; flex: none; transition: transform 200ms, background 300ms; white-space: nowrap; }
	.pill:active { transform: scale(0.92); }
	.pill.ok { background: color-mix(in srgb, var(--green) 18%, transparent); color: var(--green); }
	.pill:disabled { background: var(--fill); color: var(--fg2); }
	.ok .tx small { color: var(--green); }
	.busy { box-shadow: inset 0 0 0 1.5px var(--accent); }
	.pulse { animation: pl 1.2s ease-in-out infinite; }
	@keyframes pl { 50% { opacity: 0.45; } }
	.spin { width: 22px; height: 22px; border-radius: 50%; border: 2.5px solid var(--fill); border-top-color: var(--accent); animation: sp 700ms linear infinite; flex: none; }
	@keyframes sp { to { transform: rotate(360deg); } }
	.sug { display: flex; align-items: center; gap: 12px; padding: 14px; margin-top: 8px !important; }
	.big { font-size: 26px; }
	h5.sp { display: flex; align-items: center; }
</style>
