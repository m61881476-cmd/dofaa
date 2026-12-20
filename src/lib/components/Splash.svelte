<!-- شاشة البداية: خط برتقالي واحد بيترسم بنعومة (لفة صغيرة وبعدين يطلع سهم)، وبعدين «دُفعة» تظهر من ضباب خفيف،
     والإمضاء «by Muhammad» يتكتب تحت من الشمال لليمين. كلها أقل من 4 ثواني، ودوسة في أي حتة بتعدّيها.
     الخطوط والكلام من ملفات جوه التطبيق، فبتشتغل من غير نت. -->
<script lang="ts">
	import { MARK } from '#lib/mark.ts';
	let { done }: { done: () => void } = $props();
	let out = $state(false);
	let ended = false;
	function finish() {
		if (ended) return;
		ended = true;
		out = true;
		setTimeout(() => { document.documentElement.classList.remove('boot'); done(); }, 340);
	}
	$effect(() => {
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const t = setTimeout(finish, reduce ? 900 : 3650);
		return () => clearTimeout(t);
	});
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div class="splash" class:out role="presentation" onclick={finish}>
	<svg class="mark" viewBox="0 0 100 100" aria-label="دُفعة">
		<defs>
			<linearGradient id="spg" gradientUnits="userSpaceOnUse" x1="16" y1="68" x2="82" y2="30">
				<stop offset="0" stop-color="#d9653d" /><stop offset="1" stop-color="#f6a173" />
			</linearGradient>
			<filter id="spglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2" /></filter>
		</defs>
		<g class="glow" filter="url(#spglow)">
			{#each MARK as d (d)}<path {d} />{/each}
		</g>
		<path class="ln" pathLength="1" d={MARK[0]} />
		<path class="ln tip" pathLength="1" d={MARK[1]} />
		<path class="ln tip" pathLength="1" d={MARK[2]} />
	</svg>
	<div class="name">دُفعة</div>
	<svg class="sig" viewBox="0 0 300 70" aria-label="by Muhammad">
		<defs>
			<linearGradient id="spfade" x1="0" x2="1"><stop offset="0" stop-color="#fff" /><stop offset=".82" stop-color="#fff" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
			<mask id="spwipe" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="70"><rect class="wipe" x="-40" y="0" width="340" height="70" fill="url(#spfade)" /></mask>
		</defs>
		<text x="150" y="48" text-anchor="middle" mask="url(#spwipe)">by Muhammad</text>
	</svg>
</div>

<style>
	@font-face { font-family: 'Reem Kufi Splash'; src: url('/fonts/reem-kufi-ar-700.woff2') format('woff2'); font-weight: 700; font-display: block; }
	@font-face { font-family: 'Great Vibes'; src: url('/fonts/great-vibes.woff2') format('woff2'); font-display: block; }
	.splash { position: fixed; inset: 0; z-index: 100; display: flex; flex-direction: column; align-items: center; justify-content: center; background: radial-gradient(120% 70% at 50% 45%, #1a1715 0, #0b0b0b 70%); cursor: pointer; -webkit-tap-highlight-color: transparent; transition: opacity 0.34s ease, transform 0.34s ease; }
	.splash.out { opacity: 0; transform: scale(1.015); }
	.mark { width: min(34vw, 150px); overflow: visible; }
	/* الخط: بيترسم مرة واحدة. مخفي لحد ما يبدأ عشان مايبانش نقطة في الطرف قبل الرسم */
	.ln { fill: none; stroke: url(#spg); stroke-width: 6.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 2; stroke-dashoffset: 1; opacity: 0; animation: draw 1.35s 0.3s cubic-bezier(0.65, 0, 0.35, 1) both; }
	.tip { animation: draw 0.36s 1.6s cubic-bezier(0.22, 0.61, 0.36, 1) both; }
	@keyframes draw { 0% { stroke-dashoffset: 1; opacity: 0; } 0.01% { opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 1; } }
	/* لمعة خفيفة بعد ما الرسمة تخلص: نسخة مضببة ثابتة بتظهر بالشفافية بس (أخف على الموبايل) */
	.glow path { fill: none; stroke: #e8794f; stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; }
	.glow { opacity: 0; animation: glow 1s 1.75s ease-out both; }
	@keyframes glow { to { opacity: 0.38; } }
	.name { font: 700 28px/1 'Reem Kufi Splash', 'Plex Ar', system-ui, sans-serif; color: #f4efe7; margin-top: 22px; letter-spacing: 0.3px; opacity: 0; filter: blur(6px); transform: translateY(6px); animation: nameIn 0.75s 1.8s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
	@keyframes nameIn { to { opacity: 1; filter: blur(0); transform: none; } }
	.sig { position: absolute; bottom: calc(env(safe-area-inset-bottom, 0px) + 6.5%); width: min(44vw, 200px); }
	.sig text { font-family: 'Great Vibes', cursive; font-size: 40px; fill: #9a938a; }
	/* الإمضاء بيتكتب من الشمال لليمين بحافة ناعمة */
	.wipe { transform: translateX(-300px); animation: wipe 1.25s 2.25s cubic-bezier(0.45, 0, 0.25, 1) both; }
	@keyframes wipe { to { transform: translateX(0); } }
	@media (prefers-reduced-motion: reduce) {
		.ln, .tip { animation: none; stroke-dashoffset: 0; opacity: 1; }
		.glow { animation: none; opacity: 0.38; }
		.name { animation: none; opacity: 1; filter: none; transform: none; }
		.wipe { animation: none; transform: none; }
	}
</style>
