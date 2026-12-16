<!-- لوجو دُفعة: حرف د زيتوني على كريمي، والضمة دايرة خوخي (الدفعة لقدّام).
     icon = الأيقونة بالخلفية، mark = العلامة بس. jump = الضمة بتنط بحركة spring. -->
<script lang="ts">
	import { DAL } from '#lib/glyphs.ts';
	let {
		size = 96,
		variant = 'icon',
		jump = false,
		ink = '#3F4A30',
		dot = '#F2B694',
		bg = '#F1E1D3'
	}: { size?: number; variant?: 'icon' | 'mark'; jump?: boolean; ink?: string; dot?: string; bg?: string } = $props();
	/* الحرف متوسّط في مربع 1000×1000 */
	const s = 0.68;
	const tx = 500 - (DAL.box[0] + DAL.box[2] / 2) * s;
	const ty = 690;
</script>

<svg class:jump width={size} height={size} viewBox="0 0 1000 1000" role="img" aria-label="دُفعة">
	{#if variant === 'icon'}<rect width="1000" height="1000" rx="225" fill={bg} />{/if}
	<path d={DAL.d} transform="translate({tx} {ty}) scale({s})" fill={ink} />
	<circle class="dot" cx="408" cy="250" r="78" fill={dot} />
</svg>

<style>
	svg { display: block; overflow: visible; }
	.dot { transform-box: fill-box; transform-origin: center; }
	.jump .dot { animation: jump 1100ms both; }
	@keyframes jump {
		0% { transform: translateY(0) scale(1); }
		18% { transform: translateY(40px) scale(1.15, 0.8); animation-timing-function: var(--bounce); }
		60% { transform: translateY(-120px) scale(0.95, 1.08); }
		100% { transform: translateY(0) scale(1); }
	}
</style>
