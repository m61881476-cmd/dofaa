<!-- صفحة لسه جاية: الشخصية بتقول إيه اللي نازل -->
<script lang="ts">
	import Character from './Character.svelte';
	let { who = 'sanad', title, text }: { who?: 'sanad' | 'wanas'; title: string; text: string } = $props();
</script>

<div class="soon">
	<h2>{title}</h2>
	<div class="card">
		<div class="pop"><Character {who} size={80} /></div>
		<p class="rise" style="--i:2">{text}</p>
		<span class="tag rise" style="--i:3">نازل في التحديث الجاي</span>
	</div>
</div>

<style>
	.soon { height: 100%; overflow: auto; padding: 8px 16px 20px; }
	h2 { margin: 4px 4px 12px; font-size: 26px; font-weight: 700; }
	.card { display: grid; justify-items: center; gap: 12px; padding: 32px 22px; border-radius: var(--r-lg); background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); text-align: center; }
	p { margin: 0; font-size: 16px; line-height: 1.7; }
	.tag { font-size: 12.5px; padding: 4px 12px; border-radius: 99px; background: var(--fill); color: var(--fg2); }
</style>
