<!-- ترتيب الدفعة: لستة وهمية عليها بلور وقفل و«قريبًا» — مفيش سيرفر ولا بيانات حقيقية -->
<script lang="ts">
	const FAKE = [['محمد', 2480], ['فاطمة', 2315], ['جنى', 2190], ['يوسف', 1985], ['مريم', 1870], ['عمر', 1720], ['سلمى', 1655], ['آدم', 1540], ['ملك', 1420], ['زياد', 1310]] as const;
	const medal = ['🥇', '🥈', '🥉'];
</script>

<div class="rank">
	<h2>ترتيب الدفعة</h2>
	<div class="box">
		<ol class="fake" aria-hidden="true">
			{#each FAKE as [n, xp], i}
				<li><span class="n">{medal[i] ?? i + 1}</span><span class="av">{n[0]}</span><b>{n}</b><em>{xp} XP</em></li>
			{/each}
		</ol>
		<div class="lock">
			<div class="pad pop">
				<svg width="34" height="34" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor" /><path d="M8 10.5V8a4 4 0 018 0v2.5" fill="none" stroke="currentColor" stroke-width="2" /></svg>
			</div>
			<b class="rise" style="--i:2">قريبًا</b>
			<span class="rise" style="--i:3">Coming soon</span>
			<p class="rise" style="--i:4">هتشوف مكانك وسط دفعتك، والأسبوع ده وكل الترم.</p>
		</div>
	</div>
</div>

<style>
	.rank { height: 100%; overflow: auto; padding: 8px 16px 20px; }
	h2 { margin: 4px 4px 12px; font-size: 26px; font-weight: 700; }
	.box { position: relative; border-radius: var(--r-lg); overflow: hidden; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); }
	.fake { list-style: none; margin: 0; padding: 6px 0; filter: blur(5px); opacity: 0.75; user-select: none; }
	.fake li { display: flex; align-items: center; gap: 12px; padding: 11px 16px; }
	.fake li + li { border-top: 0.5px solid var(--sep); }
	.n { width: 26px; text-align: center; font-weight: 700; color: var(--fg2); }
	.av { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); font-weight: 700; }
	.fake b { flex: 1; font-weight: 600; }
	.fake em { font-style: normal; color: var(--fg2); font-size: 14px; direction: ltr; }
	.lock { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 4px; text-align: center; padding: 20px; background: linear-gradient(transparent, color-mix(in srgb, var(--bg2) 55%, transparent) 30%, color-mix(in srgb, var(--bg2) 55%, transparent) 70%, transparent); }
	.pad { width: 68px; height: 68px; border-radius: 22px; display: grid; place-items: center; background: var(--glass); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); box-shadow: var(--shadow), 0 0 0 0.5px var(--sep); margin-bottom: 8px; }
	.lock b { font-size: 22px; }
	.lock span { color: var(--fg2); font-size: 14px; letter-spacing: 0.4px; direction: ltr; }
	.lock p { margin: 6px 0 0; color: var(--fg2); font-size: 14px; max-width: 240px; }
</style>
