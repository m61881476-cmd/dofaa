<!-- شاشة 5: الربط (تجريبي): صفوف خضرا «مربوط ✓» بتظهر ورا بعض -->
<script lang="ts">
	const MAIN = [
		{ e: '💬', t: 'واتساب' },
		{ e: '👥', t: 'جروب الدفعة' },
		{ e: '🗓️', t: 'التقويم' },
		{ e: '📁', t: 'Google Drive' }
	];
	const MORE = ['📺 يوتيوب', '🏫 موقع الكلية', '📨 Gmail'];
</script>

<div class="wrap">
	<p class="cap rise" style="--i:2">مربوط في دُفعة <span class="beta">تجريبي</span></p>
	{#each MAIN as m, i}
		<div class="row rise" style="--i:{i + 3}">
			<span class="e">{m.e}</span><b>{m.t}</b>
			<span class="st">مربوط <i class="pop" style="--i:{i + 6}">✓</i></span>
		</div>
	{/each}
	<div class="more">
		{#each MORE as m, i}<span class="chip pop" style="--i:{i + 8}">{m} <s>✓</s></span>{/each}
		<span class="chip pop" style="--i:11">+4</span>
	</div>
</div>

<style>
	.wrap { display: grid; gap: 7px; width: 100%; }
	.cap { margin: 0 0 4px; text-align: center; color: var(--fg2); font-size: 14px; }
	.beta { font-size: 11px; padding: 1px 7px; border-radius: 99px; background: var(--fill); color: var(--fg2); margin-inline-start: 4px; }
	.row { display: flex; align-items: center; gap: 12px; padding: 10px 16px; border-radius: 99px; background: color-mix(in srgb, var(--green) 14%, var(--bg2)); box-shadow: 0 0 0 1px color-mix(in srgb, var(--green) 25%, transparent); }
	.row b { flex: 1; font-weight: 600; }
	.e { font-size: 19px; }
	.st { display: flex; align-items: center; gap: 7px; color: var(--green); font-size: 14px; }
	.st i { font-style: normal; width: 22px; height: 22px; border-radius: 50%; background: var(--green); color: #fff; display: grid; place-items: center; font-size: 12px; }
	.more { display: flex; flex-wrap: wrap; gap: 7px; justify-content: center; margin-top: 6px; }
	.chip { padding: 6px 12px; border-radius: 99px; background: var(--bg2); box-shadow: 0 0 0 1px var(--sep); font-size: 13.5px; }
	.chip s { text-decoration: none; color: var(--green); }
</style>
