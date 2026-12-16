<!-- شاشة 2: بياناتك فين — صفوف بتتفتح. الكلام لازم يفضل مطابق للي التطبيق بيعمله فعلًا. -->
<script lang="ts">
	const ROWS = [
		{ e: '👤', t: 'اسمك', s: 'على موبايلك بس', d: 'عشان سَنَد ووَنَس ينادوك بيه. مش بيتبعت لأي حد.' },
		{ e: '🎙️', t: 'تسجيلات المحاضرات', s: 'على موبايلك، وإنت اللي بتبعت', d: 'الصوت والكلام المكتوب بيتحفظوا على موبايلك. وإنت بتسجّل، الصوت بيروح لخدمة الكتابة في المتصفح (Google في كروم، Apple في سفاري) عشان يتحول لكلام. والكلام المكتوب مابيوصلش لمحمد غير لما إنت تدوس «ابعت».' },
		{ e: '📱', t: 'رقم موبايلك', s: 'لو حبيت تحطه', d: 'بيتحفظ على موبايلك بس. الربط بالواتساب لسه تجريبي ومش بيبعت حاجة.' },
		{ e: '📈', t: 'تقدمك ونقطك', s: 'على موبايلك', d: 'الـ XP والسلسلة والإجابات على موبايلك. ترتيب الدفعة لسه مقفول.' },
		{ e: '🔔', t: 'الإشعارات', s: 'بإذنك بس', d: 'مش هتوصلك غير لو دوست «سماح»، وتقدر تقفلها من إعدادات الموبايل في أي وقت.' }
	];
	let open = $state(-1);
</script>

<div class="card rise" style="--i:2">
	{#each ROWS as r, i}
		<button class="row" aria-expanded={open === i} onclick={() => (open = open === i ? -1 : i)}>
			<span class="e">{r.e}</span>
			<span class="tx"><b>{r.t}</b><small>{r.s}</small>
				<span class="more" class:on={open === i}><span>{r.d}</span></span>
			</span>
			<svg class="chev" class:on={open === i} width="14" height="14" viewBox="0 0 14 14"><path d="M3 5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
		</button>
	{/each}
</div>

<style>
	.card { width: 100%; border-radius: var(--r-lg); background: var(--bg2); box-shadow: 0 0 0 1px var(--sep); overflow: hidden; text-align: start; }
	.row { display: flex; gap: 12px; align-items: flex-start; width: 100%; padding: 13px 15px; text-align: start; }
	.row + .row { border-top: 1px solid var(--sep); }
	.e { width: 30px; height: 30px; border-radius: 9px; background: var(--fill); display: grid; place-items: center; font-size: 15px; flex: none; }
	.tx { flex: 1; display: grid; }
	.tx b { font-weight: 600; font-size: 15px; }
	.tx small { color: var(--fg2); font-size: 13px; }
	.more { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 450ms var(--spring); }
	.more.on { grid-template-rows: 1fr; }
	.more > span { overflow: hidden; font-size: 13.5px; color: var(--fg2); line-height: 1.6; }
	.more.on > span { padding-top: 6px; }
	.chev { color: var(--fg3); margin-top: 8px; transition: transform 400ms var(--spring); flex: none; }
	.chev.on { transform: rotate(180deg); }
</style>
