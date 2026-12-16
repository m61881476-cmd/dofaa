<!-- شاشة البداية: اللوجو بيظهر بـ spring، والضمة بتنط، وبعدين التطبيق يفتح -->
<script lang="ts">
	import Logo from './Logo.svelte';
	import Wordmark from './Wordmark.svelte';
	let { done }: { done: () => void } = $props();
	$effect(() => {
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const t = setTimeout(done, reduce ? 300 : 1500);
		return () => clearTimeout(t);
	});
</script>

<div class="splash">
	<div class="pop"><Logo size={112} jump /></div>
	<div class="word rise" style="--i:4"><Wordmark height={34} /></div>
</div>

<style>
	.splash { position: fixed; inset: 0; display: grid; place-content: center; justify-items: center; gap: 18px; background: var(--bg); }
	.splash :global(svg) { filter: drop-shadow(0 14px 30px rgba(0, 0, 0, 0.18)); }
	.word :global(svg) { filter: none; }
</style>
