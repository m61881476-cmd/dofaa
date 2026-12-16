<!-- شاشة 6: شاشة قفل باهتة، وإشعار بينزل والكلام بيتكتب جواه، وبعدين إشعار تاني مكانه -->
<script lang="ts">
	const MSGS = ['امتحان المحاسبة اتنقل للتلات. أعملك خطة جديدة؟', 'المحاضرة النهارده الساعة 10، متنساش تسجلها 🎙️', 'سلسلتك 6 أيام 🔥 سؤالين بس وتكمّل'];
	let idx = $state(0);
	let shown = $state('');
	$effect(() => {
		let i = 0, n = 0, alive = true;
		const T: ReturnType<typeof setTimeout>[] = [];
		const type = () => {
			if (!alive) return;
			const full = MSGS[i];
			n++;
			shown = full.slice(0, n);
			if (n < full.length) T.push(setTimeout(type, 34));
			else T.push(setTimeout(() => { i = (i + 1) % MSGS.length; idx = i; n = 0; shown = ''; T.push(setTimeout(type, 500)); }, 2200));
		};
		T.push(setTimeout(type, 700));
		return () => { alive = false; T.forEach(clearTimeout); };
	});
</script>

<div class="lock rise" style="--i:2">
	<div class="time">9:41</div>
	{#key idx}
		<div class="note">
			<img src="icons/icon-192.png" alt="" width="34" height="34" />
			<div><b>دُفعة</b><span>{shown}<i class="caret"></i></span></div>
			<em>الآن</em>
		</div>
	{/key}
	<div class="ghost"><i></i><i></i></div>
	<div class="ghost"><i></i><i></i></div>
</div>

<style>
	.lock { position: relative; width: 100%; height: 260px; border-radius: 28px; background: linear-gradient(180deg, var(--bg2), var(--bg)); box-shadow: 0 0 0 1px var(--sep); overflow: hidden; padding: 16px 14px; display: grid; align-content: start; gap: 8px; }
	.time { text-align: center; font-size: 38px; font-weight: 600; color: var(--fg3); letter-spacing: 1px; direction: ltr; }
	.note { display: flex; gap: 10px; align-items: flex-start; padding: 11px 12px; border-radius: 18px; background: var(--glass); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); box-shadow: var(--shadow), 0 0 0 1px var(--sep); animation: drop var(--spring-d) var(--spring) both; text-align: start; }
	@keyframes drop { from { transform: translateY(-120%) scale(0.95); opacity: 0; } }
	.note img { border-radius: 8px; flex: none; }
	.note div { flex: 1; display: grid; font-size: 13.5px; line-height: 1.45; min-height: 40px; }
	.note em { font-style: normal; font-size: 11.5px; color: var(--fg2); }
	.caret { display: inline-block; width: 1.5px; height: 13px; background: var(--fg2); margin-inline-start: 2px; vertical-align: middle; animation: bl 900ms steps(1) infinite; }
	@keyframes bl { 50% { opacity: 0; } }
	.ghost { display: flex; gap: 10px; align-items: center; padding: 12px; border-radius: 18px; background: var(--fill2); opacity: 0.6; }
	.ghost i:first-child { width: 30px; height: 30px; border-radius: 8px; background: var(--fill); }
	.ghost i:last-child { flex: 1; height: 9px; border-radius: 5px; background: var(--fill); margin-inline-end: 40%; }
</style>
