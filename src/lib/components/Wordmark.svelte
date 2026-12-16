<!-- كلمة «دُفعة» بخط Reem Kufi كرسمة (من غير ما نحمّل الخط) -->
<script lang="ts">
	import { WORD } from '#lib/glyphs.ts';
	let { height = 40, color = 'currentColor' }: { height?: number; color?: string } = $props();
	const [x, y, w, h] = WORD.box;
	const pad = 20;
</script>

<svg viewBox="{x - pad} {y - pad} {w + pad * 2} {h + pad * 2}" height={height} width={(height * (w + pad * 2)) / (h + pad * 2)} role="img" aria-label="دُفعة">
	<path d={WORD.d} fill={color} />
</svg>

<style>svg { display: block; }</style>
