<!-- الإعدادات: صفحة كاملة بشكل إعدادات الآيفون، فيها بحث، وصفحة الربط، والخصوصية، ومسح البيانات -->
<script lang="ts">
	import { app } from '#lib/app.svelte.ts';
	import { xp, levelOf } from '#lib/xp.svelte.ts';
	import * as notify from '#lib/notify.ts';
	import { norm } from '#lib/chat.ts';
	import Connect from '#lib/onboarding/Connect.svelte';
	let { open = $bindable(false), theme = $bindable('') }: { open?: boolean; theme?: string } = $props();

	let page = $state<'main' | 'links' | 'privacy'>('main');
	let q = $state('');
	let ns = $state<notify.NotifyState>('default');
	let sure = $state<'' | 'chat' | 'all'>('');
	$effect(() => { if (open) { ns = notify.state(); page = 'main'; q = ''; sure = ''; } });
	const show = (...labels: string[]) => !q.trim() || labels.some((l) => norm(l).includes(norm(q)));
	const NS: Record<notify.NotifyState, string> = { granted: 'شغّالة', denied: 'مقفولة', default: 'مش متفعّلة', 'install-first': 'ثبّت التطبيق الأول', unsupported: 'مش مدعومة' };
	const lvl = $derived(levelOf(xp.xp).cur.name);

	async function bell() { if (ns === 'default') ns = await notify.ask(app.name); }
	function wipe(what: 'chat' | 'all') {
		if (sure !== what) { sure = what; return; }
		try {
			if (what === 'chat') localStorage.removeItem('dofaa:chat');
			else Object.keys(localStorage).filter((k) => k.startsWith('dofaa:')).forEach((k) => localStorage.removeItem(k));
		} catch { /* */ }
		location.reload();
	}
	$effect(() => {
		if (!open) return;
		const k = (e: KeyboardEvent) => e.key === 'Escape' && (page === 'main' ? (open = false) : (page = 'main'));
		addEventListener('keydown', k);
		return () => removeEventListener('keydown', k);
	});
</script>

{#if open}
	<div class="set" role="dialog" aria-label="الإعدادات">
		<header>
			{#if page === 'main'}
				<span class="sp"></span><b>الإعدادات</b><button class="done" onclick={() => (open = false)}>تم</button>
			{:else}
				<button class="back" onclick={() => (page = 'main')}>› الإعدادات</button><b>{page === 'links' ? 'الربط' : 'الخصوصية'}</b><span class="sp"></span>
			{/if}
		</header>

		<div class="body">
			{#if page === 'main'}
				<label class="search"><svg width="15" height="15" viewBox="0 0 16 16"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg><input bind:value={q} placeholder="دوّر في الإعدادات" /></label>

				{#if show('البروفايل', app.name, 'المستوى', 'XP')}
					<button class="me row" onclick={() => { open = false; app.profile = true; }}>
						<span class="av">{app.name.trim()[0] ?? '؟'}</span>
						<span class="tx"><b>{app.name || 'من غير اسم'}</b><small>{lvl} · {xp.xp} XP</small></span><i>‹</i>
					</button>
				{/if}

				<div class="grp">
					{#if show('الإشعارات', 'تنبيه')}
						<button class="row" onclick={bell}><span class="ic" style="--c:#ff3b30">🔔</span><span class="tx">الإشعارات<small>{ns === 'install-first' ? 'على الآيفون: مشاركة ← إضافة إلى الشاشة الرئيسية' : ns === 'denied' ? 'تفتحها من إعدادات الموبايل' : 'الامتحانات الجديدة والمحاضرات الجاهزة'}</small></span><em class:on={ns === 'granted'}>{NS[ns]}</em>{#if ns === 'default'}<i>‹</i>{/if}</button>
					{/if}
					{#if show('الربط', 'واتساب', 'التقويم', 'كونكتورز')}
						<button class="row" onclick={() => (page = 'links')}><span class="ic" style="--c:#34c759">🔗</span><span class="tx">الربط<small>واتساب · التقويم · الإشعارات</small></span><i>‹</i></button>
					{/if}
				</div>

				<div class="grp">
					{#if show('المسار', 'انتظام', 'انتساب')}
						<div class="row"><span class="ic" style="--c:#007aff">🎓</span><span class="tx">المسار</span>
							<div class="seg">{#each [['reg', 'انتظام'], ['ext', 'انتساب']] as [v, l]}<button class:on={app.track === v} onclick={() => app.setTrack(v as 'reg' | 'ext')}>{l}</button>{/each}</div>
						</div>
					{/if}
					{#if show('الشكل', 'غامق', 'فاتح', 'المظهر')}
						<div class="row"><span class="ic" style="--c:#5856d6">🌗</span><span class="tx">الشكل</span>
							<div class="seg">{#each [['', 'تلقائي'], ['light', 'فاتح'], ['dark', 'غامق']] as [v, l]}<button class:on={theme === v} onclick={() => (theme = v)}>{l}</button>{/each}</div>
						</div>
					{/if}
					{#if show('الاسم', 'غير اسمك')}
						<button class="row" onclick={() => { open = false; app.stage = 'gate'; }}><span class="ic" style="--c:#ff9500">✏️</span><span class="tx">غيّر اسمك</span><em>{app.name}</em><i>‹</i></button>
					{/if}
				</div>

				<div class="grp">
					{#if show('الخصوصية', 'بياناتي')}
						<button class="row" onclick={() => (page = 'privacy')}><span class="ic" style="--c:#8e8e93">🔒</span><span class="tx">الخصوصية<small>كل حاجة على موبايلك</small></span><i>‹</i></button>
					{/if}
					{#if show('شاشات البداية', 'أول فتحة', 'شرح')}
						<button class="row" onclick={() => { open = false; app.replayOnboarding(); }}><span class="ic" style="--c:#af52de">✨</span><span class="tx">شوف شاشات البداية تاني</span><i>‹</i></button>
					{/if}
				</div>

				{#if show('امسح', 'المحادثة', 'البيانات', 'حذف')}
					<div class="grp">
						<button class="row red" onclick={() => wipe('chat')}><span class="tx">{sure === 'chat' ? 'متأكد؟ دوس تاني للمسح' : 'امسح المحادثة'}</span></button>
						<button class="row red" onclick={() => wipe('all')}><span class="tx">{sure === 'all' ? 'متأكد؟ دوس تاني (مش هترجع)' : 'امسح كل بياناتي'}</span></button>
					</div>
					<p class="fine">المسح بيشيل كل حاجة من على الموبايل ده: الاسم والنقط والبادجات والمحادثة والمحاضرات. مفيش نسخة عندنا عشان ترجعها.</p>
				{/if}
				<p class="ver">دُفعة · نسخة 0.3</p>

			{:else if page === 'links'}
				<p class="fine top">دوس «اربط» على اللي عايزه. مش بندخل على أي حساب ليك، ولا بنبعت حاجة من غير ما تدوس إنت.</p>
				<Connect />
			{:else}
				<div class="grp txt">
					<p>🔒 <b>كل بياناتك على موبايلك بس:</b> اسمك ونقطك والمحادثة والمحاضرات اللي سجلتها.</p>
					<p>📤 مفيش حاجة بتطلع من الموبايل غير لما <b>إنت</b> تدوس «ابعت لمحمد».</p>
					<p>🙅 مفيش حسابات ولا باسورد ولا إعلانات ولا تتبّع.</p>
					<p>🗑️ تقدر تمسح كل حاجة في أي وقت من الإعدادات.</p>
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	.set { position: fixed; inset: 0; z-index: 60; display: flex; flex-direction: column; background: var(--bg); animation: vin var(--spring-d) var(--spring) both; }
	@keyframes vin { from { transform: translateY(100%); } }
	header { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: calc(var(--safe-t) + 10px) 14px 10px; }
	header b { font-size: 17px; }
	.done { justify-self: end; padding: 6px 14px; border-radius: 99px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); font: inherit; font-weight: 700; color: var(--fg); }
	.back { justify-self: start; color: var(--accent); font: inherit; font-size: 16px; }
	.body { flex: 1; overflow-y: auto; padding: 4px 16px calc(var(--safe-b, 0px) + 30px); display: grid; align-content: start; gap: 14px; max-width: 640px; width: 100%; margin: 0 auto; box-sizing: border-box; }
	.search { display: flex; align-items: center; gap: 8px; padding: 9px 12px; border-radius: 12px; background: var(--fill); color: var(--fg2); }
	.search input { flex: 1; border: 0; background: none; font: inherit; color: var(--fg); outline: none; }
	.grp { display: grid; border-radius: 14px; background: var(--bg2); overflow: hidden; }
	.row { display: flex; align-items: center; gap: 12px; min-height: 50px; padding: 8px 14px; text-align: start; font: inherit; color: var(--fg); width: 100%; background: none; }
	.grp > .row + .row { border-top: 0.5px solid var(--sep); }
	button.row:active { background: var(--fill2); }
	.ic { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px; background: color-mix(in srgb, var(--c) 18%, transparent); font-size: 16px; flex: none; }
	.tx { flex: 1; display: grid; }
	.tx small { font-size: 12.5px; color: var(--fg2); }
	em { font-style: normal; font-size: 14px; color: var(--fg2); }
	em.on { color: var(--green); }
	.row > i { font-style: normal; color: var(--fg2); font-size: 20px; }
	.me { border-radius: 14px; background: var(--bg2); min-height: 70px; }
	.av { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: var(--accent); color: #fff; font-weight: 700; font-size: 20px; }
	.me b { font-size: 17px; }
	.seg { display: flex; padding: 2px; border-radius: 9px; background: var(--fill); }
	.seg button { padding: 5px 10px; border-radius: 7px; font: inherit; font-size: 13px; color: var(--fg); }
	.seg .on { background: var(--bg2); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15); font-weight: 700; }
	.red .tx { color: #ff3b30; text-align: center; }
	.fine { margin: -6px 6px 0; font-size: 12.5px; color: var(--fg2); line-height: 1.6; }
	.fine.top { margin: 0 4px; }
	.ver { text-align: center; color: var(--fg2); font-size: 12px; }
	.txt { padding: 14px 16px; gap: 10px; line-height: 1.7; }
	.txt p { margin: 0; }
</style>
