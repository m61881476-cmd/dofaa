<!-- شاشة 5: الربط. كل صف بزرار «اربط» وبيتربط قدامك خطوة خطوة.
     الحقيقي بس اللي بيقول «اتربط»: التقويم (بيضيف مواعيد الامتحانات فعلًا)، الإشعارات (سماح حقيقي)،
     وواتساب (بيجهّز زرار «ابعت لمحمد»، من غير ما يدخل على حسابك). والباقي «قريبًا». -->
<script lang="ts">
	import { SUBJECTS } from '#lib/finals.ts';
	import { ask, state as nState } from '#lib/notify.ts';
	import { load, save } from '#lib/store.ts';

	type Id = 'wa' | 'cal' | 'notif';
	type St = 'idle' | 'busy' | 'ok' | 'no';
	const ROWS: { id: Id; e: string; t: string; steps: string[]; ok: string }[] = [
		{ id: 'wa', e: '💬', t: 'واتساب', steps: ['بيفتح واتساب…', 'بيجهّز رقم محمد…'], ok: 'جاهز: تبعت لمحمد بدوسة' },
		{ id: 'cal', e: '🗓️', t: 'التقويم', steps: ['بيجمع مواعيد الامتحانات…', 'بيضيف تذكير قبلها بيوم…'], ok: '6 امتحانات اتضافت' },
		{ id: 'notif', e: '🔔', t: 'الإشعارات', steps: ['بيستأذن الموبايل…'], ok: 'هيوصلك الجديد' }
	];
	const SOON = ['👥 جروب الدفعة', '📁 Google Drive', '📨 Gmail', '🏫 موقع الكلية'];

	let st = $state<Record<Id, St>>({ ...{ wa: 'idle', cal: 'idle', notif: 'idle' }, ...load<Record<Id, St>>('links', {} as Record<Id, St>) });
	for (const k in st) if (st[k as Id] === 'busy') st[k as Id] = 'idle';
	let line = $state<Record<Id, string>>({ wa: '', cal: '', notif: '' });
	$effect(() => { const n = nState(); if (n === 'granted') st.notif = 'ok'; });
	const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

	/* ملف تقويم حقيقي (.ics) بمواعيد الامتحانات وتذكير قبلها بيوم */
	function calendar() {
		const z = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
		const ev = SUBJECTS.map((s) => {
			const a = new Date(s.exam), b = new Date(a.getTime() + 2 * 3600_000);
			return ['BEGIN:VEVENT', `UID:dofaa-${s.id}@dofaa`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(a)}`, `DTEND:${z(b)}`, `SUMMARY:امتحان ${s.name}`, 'DESCRIPTION:دُفعة · بالتوفيق 🤍', 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:بكرة امتحان ${s.short}`, 'END:VALARM', 'END:VEVENT'].join('\r\n');
		});
		const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//dofaa//ar', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].join('\r\n');
		const a = document.createElement('a');
		a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
		a.download = 'dofaa-exams.ics';
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 4000);
	}

	async function link(r: (typeof ROWS)[number]) {
		if (st[r.id] === 'busy' || st[r.id] === 'ok') return;
		st[r.id] = 'busy';
		for (const s of r.steps) { line[r.id] = s; await sleep(650); }
		let ok = true;
		if (r.id === 'cal') calendar();
		if (r.id === 'notif') { const n = await ask().catch(() => 'denied'); ok = n === 'granted'; line.notif = n === 'install-first' ? 'ثبّت التطبيق الأول (مشاركة ← الشاشة الرئيسية)' : ok ? '' : 'مقفولة من إعدادات الموبايل'; }
		st[r.id] = ok ? 'ok' : 'no';
		if (ok) line[r.id] = '';
		save('links', st);
	}
</script>

<div class="wrap">
	{#each ROWS as r, i (r.id)}
		<div class="row rise {st[r.id]}" style="--i:{i + 2}">
			<span class="e">{r.e}</span>
			<div class="tx"><b>{r.t}</b>{#key line[r.id]}<small class:pulse={st[r.id] === 'busy'}>{st[r.id] === 'ok' ? r.ok : line[r.id]}</small>{/key}</div>
			{#if st[r.id] === 'ok'}<span class="st">اتربط <i class="pop">✓</i></span>
			{:else if st[r.id] === 'busy'}<i class="spin"></i>
			{:else}<button class="go" onclick={() => link(r)}>{st[r.id] === 'no' ? 'تاني' : 'اربط'}</button>{/if}
		</div>
	{/each}
	<p class="cap rise" style="--i:6">قريبًا</p>
	<div class="more">{#each SOON as m, i}<span class="chip pop" style="--i:{i + 7}">{m} 🔒</span>{/each}</div>
</div>

<style>
	.wrap { display: grid; gap: 8px; width: 100%; }
	.row { display: flex; align-items: center; gap: 12px; padding: 10px 10px 10px 16px; padding-inline: 16px 10px; min-height: 58px; border-radius: 20px; background: var(--bg2); box-shadow: 0 0 0 1px var(--sep); transition: background 400ms, box-shadow 400ms; }
	.row.busy { box-shadow: 0 0 0 1.5px var(--accent); }
	.row.ok { background: color-mix(in srgb, var(--green) 14%, var(--bg2)); box-shadow: 0 0 0 1px color-mix(in srgb, var(--green) 30%, transparent); }
	.e { font-size: 22px; }
	.tx { flex: 1; display: grid; text-align: start; }
	.tx b { font-weight: 600; }
	.tx small { font-size: 12.5px; color: var(--fg2); min-height: 1em; animation: fadein 300ms both; }
	.ok .tx small { color: var(--green); }
	.pulse { animation: fadein 300ms both, pl 1.2s ease-in-out infinite !important; }
	@keyframes fadein { from { opacity: 0; translate: 0 3px; } }
	@keyframes pl { 50% { opacity: 0.45; } }
	.go { padding: 8px 16px; border-radius: 99px; background: var(--accent); color: #fff; font: inherit; font-weight: 700; font-size: 14px; transition: transform 200ms; }
	.go:active { transform: scale(0.92); }
	.st { display: flex; align-items: center; gap: 7px; color: var(--green); font-size: 14px; }
	.st i { font-style: normal; width: 24px; height: 24px; border-radius: 50%; background: var(--green); color: #fff; display: grid; place-items: center; font-size: 12px; }
	.spin { width: 22px; height: 22px; margin-inline-end: 8px; border-radius: 50%; border: 2.5px solid var(--fill); border-top-color: var(--accent); animation: sp 700ms linear infinite; }
	@keyframes sp { to { transform: rotate(360deg); } }
	.cap { margin: 8px 0 0; text-align: center; color: var(--fg2); font-size: 13px; }
	.more { display: flex; flex-wrap: wrap; gap: 7px; justify-content: center; }
	.chip { padding: 6px 12px; border-radius: 99px; background: var(--bg2); box-shadow: 0 0 0 1px var(--sep); font-size: 13px; color: var(--fg2); }
</style>
