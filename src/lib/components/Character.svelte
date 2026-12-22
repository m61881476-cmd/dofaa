<!-- سَنَد ووَنَس: بيتنفسوا، بيرمشوا، وبينطوا لما يفرحوا. الرمش جفن بلون البشرة فوق العين. -->
<script lang="ts">
	import { asset } from '$app/paths';
	type Who = 'sanad' | 'wanas' | 'lawyer' | 'accountant' | 'engineer' | 'hero';
	let { who = 'sanad', size = 64, mood = 'idle', still = false }: { who?: Who; size?: number; mood?: 'idle' | 'happy' | 'think'; still?: boolean } = $props();

	/* مكان العينين بالنسبة للصورة (٪): يسار، فوق، عرض، طول — ولون البشرة */
	const C = {
		sanad: { src: 'img/sanad.webp', ratio: 360 / 268, eyes: [[21.6, 34.2], [58.6, 34.2]], ew: 9, eh: 6.7, skin: '#ca794f', name: 'سَنَد' },
		/* شخصيات سَنَد الجديدة: نفس الرسمة بلبس تاني، فالعينين في نفس المكان */
		lawyer: { src: 'img/sanad-lawyer.webp', ratio: 360 / 268, eyes: [[21.6, 34.2], [58.6, 34.2]], ew: 9, eh: 6.7, skin: '#ca794f', name: 'سَنَد المحامي' },
		accountant: { src: 'img/sanad-accountant.webp', ratio: 360 / 268, eyes: [[21.6, 34.2], [58.6, 34.2]], ew: 9, eh: 6.7, skin: '#ca794f', name: 'سَنَد المحاسب' },
		engineer: { src: 'img/sanad-engineer.webp', ratio: 360 / 268, eyes: [[21.6, 34.2], [58.6, 34.2]], ew: 9, eh: 6.7, skin: '#ca794f', name: 'سَنَد المهندس' },
		hero: { src: 'img/sanad-hero.webp', ratio: 360 / 268, eyes: [[21.6, 34.2], [58.6, 34.2]], ew: 9, eh: 6.7, skin: '#ca794f', name: 'سَنَد البطل' },
		wanas: { src: 'img/wanas.webp', ratio: 1454 / 1082, eyes: [[31.9, 32], [55.5, 32]], ew: 9.2, eh: 6.9, skin: '#f4b797', name: 'وَنَس' }
	} as const;
	const c = $derived(C[who]);
	/* كل شخصية بترمش في وقت مختلف عشان ميبقوش زي بعض */
	const delay = $derived(who === 'wanas' ? '2.1s' : who === 'sanad' ? '0.4s' : (0.4 + ['lawyer', 'accountant', 'engineer', 'hero'].indexOf(who) * 0.7) + 's');
	/* وَنَس دايمًا أقصر من سَنَد شوية (هو الأطول) */
	const w = $derived(who === 'wanas' ? Math.round(size * 0.9) : size);
</script>

<div class="ch {mood}" class:still style="width:{w}px;height:{w * c.ratio}px;--blink-delay:{delay}" role="img" aria-label={c.name}>
	<div class="body">
		<img src={asset(c.src)} alt="" width={w} height={Math.round(w * c.ratio)} draggable="false" />
		{#each c.eyes as [l, t]}
			<i class="lid" style="left:{l}%;top:{t}%;width:{c.ew}%;height:{c.eh}%;background:{c.skin}"></i>
		{/each}
	</div>
</div>

<style>
	.ch { position: relative; flex: none; }
	.body { position: absolute; inset: 0; transform-origin: 50% 100%; animation: breathe 3.6s ease-in-out infinite; }
	img { width: 100%; height: 100%; user-select: none; -webkit-user-drag: none; }
	.lid { position: absolute; transform-origin: top; transform: scaleY(0); animation: blink 5.2s infinite; animation-delay: var(--blink-delay); }
	@keyframes breathe { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(1.012, 0.985); } }
	@keyframes blink { 0%, 93%, 100% { transform: scaleY(0); } 95.5% { transform: scaleY(1); } }
	.happy .body { animation: hop 900ms var(--bounce) 2; }
	@keyframes hop { 0%, 100% { transform: translateY(0) scale(1); } 20% { transform: translateY(0) scale(1.06, 0.92); } 50% { transform: translateY(-16%) scale(0.97, 1.04); } }
	.think .body { animation: tilt 2.4s ease-in-out infinite; }
	@keyframes tilt { 0%, 100% { transform: rotate(0); } 50% { transform: rotate(-4deg) translateY(-2%); } }
	.still .body, .still .lid { animation: none; }
</style>
