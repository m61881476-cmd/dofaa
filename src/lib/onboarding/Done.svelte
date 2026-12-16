<!-- شاشة 7: ✓ كبيرة بتترسم، تتحول للّوجو، وبعدين سَنَد ووَنَس، وبعدها نكمّل -->
<script lang="ts">
	import Logo from '#lib/components/Logo.svelte';
	import Character from '#lib/components/Character.svelte';
	let { onfinish }: { onfinish: () => void } = $props();
	let phase = $state<'check' | 'logo' | 'chars'>('check');
	$effect(() => {
		const T = [setTimeout(() => (phase = 'logo'), 1100), setTimeout(() => (phase = 'chars'), 2100), setTimeout(onfinish, 3500)];
		return () => T.forEach(clearTimeout);
	});
</script>

<div class="done" aria-live="polite">
	{#if phase === 'check'}
		<svg class="pop" width="96" height="96" viewBox="0 0 96 96" aria-label="تمام">
			<circle cx="48" cy="48" r="48" fill="var(--green)" />
			<path class="ck" d="M28 49l13 13 27-28" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	{:else if phase === 'logo'}
		<div class="pop"><Logo size={104} jump /></div>
	{:else}
		<div class="pair">
			<div class="pop"><Character who="sanad" size={74} mood="happy" /></div>
			<div class="pop" style="--i:2"><Character who="wanas" size={66} mood="happy" /></div>
		</div>
		<p class="rise" style="--i:3">يلا نبدأ 🎉</p>
	{/if}
</div>

<style>
	.done { position: fixed; inset: 0; display: grid; place-content: center; justify-items: center; gap: 16px; background: var(--bg); }
	.ck { stroke-dasharray: 70; stroke-dashoffset: 70; animation: draw 520ms 260ms cubic-bezier(.65, 0, .35, 1) forwards; }
	@keyframes draw { to { stroke-dashoffset: 0; } }
	.pair { display: flex; gap: 18px; align-items: flex-end; }
	p { margin: 0; font-size: 19px; font-weight: 600; }
</style>
