<!-- الهدية: لما توصل مستوى جديد أو بادج كبير، سَنَد ووَنَس بيتزحلقوا الشاشة كلها ووَنَس بتخطفلك الهدية -->
<script lang="ts">
	import Ride from './Ride.svelte';
	import { app } from '#lib/app.svelte.ts';
	import { firstName } from '#lib/store.ts';
	import { BADGES, LEVELS, levelOf, xp, type Gift } from '#lib/xp.svelte.ts';
	let { gift, onclose }: { gift: Gift; onclose: () => void } = $props();
	const g = $derived(
		gift.level !== undefined ? { e: LEVELS[gift.level].emoji, small: 'مستوى جديد', big: LEVELS[gift.level].name }
			: { e: BADGES[gift.badge!].e, small: 'بادج جديد', big: BADGES[gift.badge!].t }
	);
	const have = $derived(Math.max(xp.xp, gift.level !== undefined ? LEVELS[gift.level].min : 0));
	const next = $derived(levelOf(have).next);
	const nm = $derived(firstName(app.name));
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') onclose(); }} />

<div class="gift" role="dialog" aria-modal="true" aria-label="هدية ليك">
	<div class="scene"><Ride from={1.2} /></div>
	<div class="top">
		<small>هدية ليك{nm ? ` يا ${nm}` : ''}</small>
		<span class="px">{g.e}</span>
		<b>{g.big}</b>
		<p>{g.small}{next ? ` · فاضل ${next.min - have} XP على «${next.name}»` : ' · إنت أسطورة الدفعة'}</p>
	</div>
	<button class="go" onclick={onclose}>كمّل مذاكرة</button>
</div>

<style>
	.gift { position: fixed; inset: 0; z-index: 70; background: #0d0c0b; color: #f7f3ea; animation: f 420ms ease-out both; }
	@keyframes f { from { opacity: 0; transform: scale(1.05); } }
	.scene { position: absolute; inset: 0; }
	.top { position: absolute; inset: calc(var(--safe-t) + clamp(20px, 7vh, 64px)) 20px auto; display: grid; justify-items: center; gap: 6px; text-align: center; text-shadow: 0 2px 0 rgba(13, 12, 11, 0.7); }
	.top > * { animation: pop 760ms var(--bounce) both; }
	.top > :nth-child(2) { animation-delay: 220ms; } .top > :nth-child(3) { animation-delay: 340ms; } .top > :nth-child(4) { animation-delay: 440ms; }
	@keyframes pop { from { opacity: 0; transform: translateY(18px) scale(0.7); } }
	small { font-size: 17px; font-weight: 600; color: #f0a582; }
	.px { width: 74px; height: 74px; margin: 6px 0 2px; display: grid; place-items: center; font-size: 38px; background: #d97757; box-shadow: inset 0 -7px 0 #a8512f; clip-path: polygon(0 8px, 8px 8px, 8px 0, calc(100% - 8px) 0, calc(100% - 8px) 8px, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 8px calc(100% - 8px), 0 calc(100% - 8px)); }
	b { font-size: 38px; line-height: 1.25; }
	p { margin: 0; font-size: 15.5px; color: rgba(255, 255, 255, 0.86); }
	.go { position: absolute; inset: auto 20px calc(var(--safe-b) + 22px); max-width: 440px; margin: 0 auto; height: 54px; border-radius: 99px; font-size: 17px; font-weight: 700; color: #1d1c1b; background: #f7f3ea; animation: up 700ms 500ms var(--spring) both; transition: transform 300ms var(--snap); }
	.go:active { transform: scale(0.97); }
	@keyframes up { from { opacity: 0; transform: translateY(40px); } }
	@media (prefers-reduced-motion: reduce) { .gift, .top > *, .go { animation: none; } }
	:global([data-calm]) .gift, :global([data-calm]) .top > *, :global([data-calm]) .go { animation: none; }
</style>
