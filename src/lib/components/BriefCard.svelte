<!-- كارت الرسالة: رسمة صغيرة بخط الإيد بتترسم مرة، عنوان عريض، سطرين، ونقط بعنوان متسطّر تدوس عليه يفتحلك الحاجة.
     فوقه خط «جديد» والوقت، زي رسايل الصبح. الرسومات بتاعتنا (SVG). -->
<script lang="ts">
	import type { Card, Bullet } from '#lib/brief.ts';
	let { card, fresh = false, onopen, onclose, onnotify, done = [] }: { card: Card; done?: string[]; fresh?: boolean; onopen?: (b: Bullet) => void; onclose?: () => void; onnotify?: () => void } = $props();

	const steps = $derived(card.bullets.filter((b) => b.item));
	const all = $derived(steps.length), ticks = $derived(steps.filter((b) => done.includes(b.item!)).length);
	const time = $derived.by(() => {
		const d = new Date(card.at), n = new Date();
		const t = d.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
		return (d.toDateString() === n.toDateString() ? 'النهارده ' : d.toLocaleDateString('ar-EG', { weekday: 'long' }) + ' ') + t;
	});
</script>

{#if fresh}
	<div class="new" aria-hidden="true">
		<svg viewBox="0 0 120 8" preserveAspectRatio="none"><path d="M0 4 Q 5 0 10 4 T 20 4 T 30 4 T 40 4 T 50 4 T 60 4 T 70 4 T 80 4 T 90 4 T 100 4 T 110 4 T 120 4" /></svg>
		<span>جديد</span>
		<svg viewBox="0 0 120 8" preserveAspectRatio="none"><path d="M0 4 Q 5 0 10 4 T 20 4 T 30 4 T 40 4 T 50 4 T 60 4 T 70 4 T 80 4 T 90 4 T 100 4 T 110 4 T 120 4" /></svg>
	</div>
{/if}
<p class="when">{time}</p>
<article class="card" class:draw={fresh}>
	{#if onclose}<button class="x" onclick={onclose} aria-label="اقفل الرسالة"><svg viewBox="0 0 20 20" width="14" height="14"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg></button>{/if}
	{#if card.tag}
		<div class="top"><span class="tag" style="--c:{card.color ?? '#d97757'}">{card.tag}</span>{#if card.status}<span class="st {card.status}">{card.status === 'ready' ? 'جاهز ✓' : 'بيتجهز…'}</span>{/if}</div>
	{/if}
	{#if ticks}<div class="pg" aria-label="خلصت {ticks} من {all}"><i style="--w:{ticks / all}"></i><small>{ticks === all ? 'قفلت كله 🔥' : `قفلت ${ticks} من ${all}`}</small></div>{/if}
	<svg class="art" viewBox="0 0 120 84" width="104" height="73" aria-hidden="true">
		{#if card.art === 'done'}
			<!-- ورقة امتحان عليها سطور، وعلامة صح في دايرة -->
			<path class="fill" d="M78 40c11 0 20 9 20 20s-9 20-20 20-20-9-20-20 9-20 20-20Z" />
			<path class="ln a1" pathLength="1" d="M22 8c16-1 34-1 46 0l10 10c1 16 1 38 0 56-18 1-38 1-56 0-1-20-1-46 0-66Z" />
			<path class="ln a2" pathLength="1" d="M68 8c1 4 1 7 0 10 3 0 7 0 10 0" />
			<path class="ln a3" pathLength="1" d="M31 26c9-1 18-1 26 0M31 38c8-1 16-1 22 0M31 50c6-1 11-1 16 0" />
			<path class="ln a4" pathLength="1" d="M70 60l6 6 12-13" />
		{:else if card.art === 'spark'}
			<!-- نجمة لامعة ونجمتين صغيرين -->
			<path class="fill" d="M60 12c3 16 10 23 26 26-16 3-23 10-26 26-3-16-10-23-26-26 16-3 23-10 26-26Z" />
			<path class="ln a1" pathLength="1" d="M60 12c3 16 10 23 26 26-16 3-23 10-26 26-3-16-10-23-26-26 16-3 23-10 26-26Z" />
			<path class="ln a2" pathLength="1" d="M94 54c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z" />
			<path class="ln a3" pathLength="1" d="M24 52c1 5 3 7 8 8-5 1-7 3-8 8-1-5-3-7-8-8 5-1 7-3 8-8Z" />
			<path class="ln a4" pathLength="1" d="M14 80c30-3 62-3 92 0" />
		{:else if card.art === 'sun'}
			<!-- شمس طالعة من ورا كتابين -->
			<path class="fill sun" d="M42 48a18 18 0 0 1 36 0Z" />
			<path class="ln a1" pathLength="1" d="M42 48a18 18 0 0 1 36 0" />
			<path class="ln a2" pathLength="1" d="M60 22v-9M41 30l-6-7M79 30l6-7M33 45l-9-2M87 45l9-2" />
			<path class="ln a3" pathLength="1" d="M24 49c24-2 48-2 72 0 1 4 1 8 0 12-24 1-48 1-72 0-1-4-1-8 0-12Z" />
			<path class="ln a4" pathLength="1" d="M30 62c-1 4-1 8 0 13 21 1 42 1 62 0M34 55h22" />
		{:else if card.art === 'moon'}
			<!-- هلال ونجوم فوق كتاب مفتوح -->
			<path class="fill moon" d="M66 8c-14 2-20 14-15 25 4 9 14 13 23 9-6 0-13-4-15-12-2-9 1-17 7-22Z" />
			<path class="ln a1" pathLength="1" d="M66 8c-14 2-20 14-15 25 4 9 14 13 23 9-6 0-13-4-15-12-2-9 1-17 7-22Z" />
			<path class="ln a2" pathLength="1" d="M88 14v8M84 18h8M30 24v6M27 27h6" />
			<path class="ln a3" pathLength="1" d="M60 58c-10-5-24-6-38-4v20c14-2 28-1 38 4 10-5 24-6 38-4V54c-14-2-28-1-38 4Z" />
			<path class="ln a4" pathLength="1" d="M60 58v20" />
		{:else if card.art === 'flag'}
			<!-- علم على تل: وصلت -->
			<path class="fill" d="M62 12c10 2 18-3 28 0v20c-10-3-18 2-28 0Z" />
			<path class="ln a1" pathLength="1" d="M8 78c20-18 40-26 56-26s34 8 50 26" />
			<path class="ln a2" pathLength="1" d="M62 54V10" />
			<path class="ln a3" pathLength="1" d="M62 12c10 2 18-3 28 0v20c-10-3-18 2-28 0" />
			<path class="ln a4" pathLength="1" d="M24 40l3-6 3 6M98 46l2-4 2 4" />
		{:else}
			<!-- كتاب مفتوح -->
			<path class="fill" d="M60 22c-10-6-24-8-40-6v48c16-2 30 0 40 6Z" />
			<path class="ln a1" pathLength="1" d="M60 22c-10-6-24-8-40-6v48c16-2 30 0 40 6 10-6 24-8 40-6V16c-16-2-30 0-40 6Z" />
			<path class="ln a2" pathLength="1" d="M60 22v48" />
			<path class="ln a3" pathLength="1" d="M70 32c8-2 14-2 20-1M70 44c8-2 14-2 20-1" />
			<path class="ln a4" pathLength="1" d="M12 78c32-3 64-3 96 0" />
		{/if}
	</svg>
	<h3>{card.title}</h3>
	<p class="tx">{card.text}</p>
	{#if card.bullets.length}
		<ul>
			{#each card.bullets as b}
				<li>
					{#if b.item || b.tab || b.ask}<button class="bt" onclick={() => onopen?.(b)}>{b.t}</button>{#if b.item && done.includes(b.item)}<em class="ok">✓ خلصت</em>{/if}{:else}<b class="bt plain">{b.t}</b>{/if}
					<span>{b.d}</span>
				</li>
			{/each}
		</ul>
	{/if}
	{#if card.ask && onnotify}<button class="bell" onclick={onnotify}>🔔 فعّل الإشعارات عشان توصلك الرسالة الجاية</button>{/if}
</article>

<style>
	.new { display: flex; align-items: center; gap: 10px; margin: 6px 0 0; color: #d97757; }
	.new svg { flex: 1; height: 8px; }
	.new path { fill: none; stroke: currentColor; stroke-width: 1.2; vector-effect: non-scaling-stroke; }
	.new span { font-size: 14px; font-weight: 600; }
	.when { margin: 2px 0 0; text-align: center; font-size: 13px; color: var(--fg2); }
	.card { position: relative; align-self: stretch; padding: 18px 18px 16px; border-radius: 24px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); animation: in 520ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
	@keyframes in { from { opacity: 0; transform: translateY(10px); } }
	.x { position: absolute; top: 12px; inset-inline-end: 12px; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; color: var(--fg2); background: var(--fill2); transition: transform 200ms; }
	.x:active { transform: scale(0.9); }
	.top { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0 0 12px; padding-inline-end: 40px; }
	.tag { padding: 4px 10px; border-radius: 99px; font-size: 13px; font-weight: 600; color: var(--c); background: color-mix(in srgb, var(--c) 14%, transparent); }
	.st { padding: 4px 10px; border-radius: 99px; font-size: 12.5px; font-weight: 600; }
	.st.ready { color: #2f8a4e; background: color-mix(in srgb, #34c759 16%, transparent); }
	.st.prep { color: #b4691d; background: color-mix(in srgb, #ff9500 16%, transparent); }
	.st.prep::before { content: ''; display: inline-block; width: 6px; height: 6px; margin-inline-end: 6px; border-radius: 50%; background: currentColor; vertical-align: middle; animation: beat 1.2s ease-in-out infinite; }
	@keyframes beat { 50% { opacity: 0.3; } }
	.art { display: block; margin: 0 0 10px; color: var(--fg); }
	.ln { fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
	.fill { fill: #7fae8f; opacity: 0.9; }
	.fill.sun { fill: #e8a15c; } .fill.moon { fill: #e9c46a; }
	.ok { margin-inline-start: 8px; font-style: normal; font-size: 13px; font-weight: 600; color: #2f8a4e; }
	.pg { display: flex; align-items: center; gap: 10px; margin: 0 0 12px; }
	.pg i { flex: 1; height: 6px; border-radius: 99px; background: linear-gradient(90deg, var(--fill), var(--fill)); position: relative; overflow: hidden; }
	.pg i::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: #34c759; transform-origin: right; transform: scaleX(var(--w)); transition: transform 600ms var(--spring); }
	.pg small { font-size: 13px; font-weight: 600; color: var(--fg2); }
	.draw .ln { stroke-dasharray: 1; stroke-dashoffset: 1; animation: ink 700ms ease-out forwards; }
	.draw .a2 { animation-delay: 300ms; } .draw .a3 { animation-delay: 550ms; } .draw .a4 { animation-delay: 800ms; }
	.draw .fill { opacity: 0; animation: tint 500ms ease-out 900ms forwards; }
	@keyframes ink { to { stroke-dashoffset: 0; } }
	@keyframes tint { to { opacity: 0.9; } }
	h3 { margin: 0 0 6px; font-size: 19px; font-weight: 700; line-height: 1.4; }
	.tx { margin: 0; font-size: 16px; line-height: 1.75; }
	ul { margin: 12px 0 0; padding: 0 20px 0 0; display: grid; gap: 10px; }
	li { font-size: 16px; line-height: 1.75; }
	li::marker { color: var(--fg); }
	.bt { display: inline; padding: 0; font-weight: 600; text-align: start; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 7px; text-decoration-color: var(--fg3); }
	.bt.plain { text-decoration: none; }
	button.bt:active { opacity: 0.6; }
	li span { display: block; margin-top: 4px; color: var(--fg); }
	.bell { margin-top: 14px; width: 100%; padding: 11px 14px; border-radius: 99px; background: var(--fill2); font-size: 14.5px; font-weight: 600; }
	.bell:active { transform: scale(0.98); }
	@media (prefers-reduced-motion: reduce) { .draw .ln { stroke-dashoffset: 0; animation: none; } .draw .fill { opacity: 0.9; animation: none; } }
</style>
