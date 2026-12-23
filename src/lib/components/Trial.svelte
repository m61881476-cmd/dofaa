<!-- نهاية التجربة المجانية: رزمة فلوس بجناحات بتطير، ودعوة للاشتراك.
     مقفولة لحد ما محمد يحدد الميعاد (static/data/focus.json ← trialEnd). ?trial بيعرضها للتجربة -->
<script lang="ts">
	import Sticker from './Sticker.svelte';
	import { app } from '#lib/app.svelte.ts';
	import { firstName } from '#lib/store.ts';
	let { onclose }: { onclose: () => void } = $props();
	const nm = $derived(firstName(app.name));
	function go() { onclose(); app.tab = 'chat'; app.ask = 'الاشتراك بكام؟'; }
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') onclose(); }} />
<div class="t" role="dialog" aria-modal="true" aria-label="التجربة المجانية خلصت">
	<div class="sky" aria-hidden="true">
		{#each [[74, 12, 0, 9], [52, 70, 1.6, 11], [92, 40, 3.1, 8], [44, 24, 4.4, 12], [62, 84, 5.6, 10]] as [s, x, d, k]}<span style="left:{x}%;animation-delay:-{d}s;animation-duration:{k}s"><Sticker id="cash" size={s} /></span>{/each}
	</div>
	<div class="b">
		<Sticker id="cash" size={170} />
		<h2>التجربة المجانية طارت{nm ? ` يا ${nm}` : ''}</h2>
		<p>كمّل مع سَنَد ووَنَس ومَرَح لآخر الترم بـ <b>99 جنيه</b>.</p>
		<button class="go" onclick={go}>اشترك وكمّل</button>
		<button class="no" onclick={onclose}>بعدين</button>
	</div>
</div>

<style>
	.t { position: fixed; inset: 0; z-index: 72; display: grid; align-items: end; background: linear-gradient(#17324a, #2f6f73 55%, #1d1c1b 55.2%); color: #f7f3ea; animation: f 380ms both; overflow: hidden; }
	@keyframes f { from { opacity: 0; } }
	.sky span { position: absolute; top: 0; opacity: 0.85; animation: fly 9s linear infinite; }
	@keyframes fly { from { transform: translate(-30px, 62vh) rotate(-8deg); } to { transform: translate(60px, -140px) rotate(10deg); } }
	.b { position: relative; display: grid; justify-items: center; gap: 8px; max-width: 460px; width: 100%; margin: 0 auto; padding: 0 22px calc(var(--safe-b) + 20px); text-align: center; background: linear-gradient(transparent 85px, #1d1c1b 85px); box-sizing: border-box; }
	h2 { margin: 6px 0 0; font-size: 25px; } p { margin: 0 0 12px; font-size: 16.5px; line-height: 1.7; color: rgba(247, 243, 234, 0.82); } p b { color: #a6d79c; }
	button { width: 100%; height: 52px; border-radius: 99px; font-size: 17px; font-weight: 700; } .go { background: #f7f3ea; color: #1d1c1b; } .no { background: #35322f; color: #f7f3ea; }
	button:active { transform: scale(0.98); }
	@media (prefers-reduced-motion: reduce) { .sky { display: none; } } :global([data-calm]) .sky { display: none; }
</style>
