<!-- «الجديد في دُفعة»: شيت غامق من تحت، فوق رسمة بخط اليد بتترسم قدامك (ورقة بتتكتب وبعدين علامة صح)، وتحتها مثال صغير
     على الميزة، وبعدين العنوان وسطرين وزرار واحد. زرار التشغيل/الإيقاف بيوقف الرسمة. الرسمة رسمتنا إحنا (SVG). -->
<script lang="ts">
	import { findItem } from '#lib/finals.ts';
	import { app } from '#lib/app.svelte.ts';
	import { ack } from '#lib/updates.ts';

	let k = $state(0);
	let paused = $state(false);
	const list = $derived(app.whatsNew);
	const u = $derived(list[Math.min(k, list.length - 1)]);
	const hit = $derived(u?.item ? findItem(u.item) : undefined);
	const exam = $derived(!!hit && hit.i.kind !== 'read');
	/* كل خبر برسمته: ورقة 2023، نيشان للمتوقع، ساعة للمحاكاة، مايك للصوت، ولابتوب لأي حاجة تانية */
	const art = $derived(u?.art ?? 'laptop');
	const last = $derived(k >= list.length - 1);
	const hide = () => { app.whatsNew = []; k = 0; paused = false; };
	/* «تمام» أو × أو «افتحه» بيقفلوه على طول، ومابيرجعش تاني */
	const done = () => { ack(list.map((x) => x.id)); hide(); };
	const go = (d: number) => { k = Math.max(0, Math.min(list.length - 1, k + d)); paused = false; };
	function open() {
		const id = u?.item;
		done();
		if (id) { app.openItem = id; app.tab = 'study'; }
	}
	/* السحب: يمين = اللي بعده (عربي)، شمال = اللي قبله */
	let x0 = 0, dx = $state(0), drag = false;
	const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest('button')) return; drag = true; x0 = e.clientX; };
	const move = (e: PointerEvent) => { if (drag) dx = e.clientX - x0; };
	const up = () => { if (!drag) return; drag = false; if (dx > 50) go(1); else if (dx < -50) go(-1); dx = 0; };
	const clean = (t: string) => t.replace(/\s*[\p{Extended_Pictographic}\u{FE0F}]+\s*$/u, '');
	const cap = $derived(u?.cap ?? (exam ? 'جاوب وشوف الشرح' : 'افتحه وجرّب'));
</script>

{#if u}
	<div class="scrim" role="presentation"></div>
	<div class="sheet" role="dialog" tabindex="-1" aria-modal="true" aria-label="الجديد في دُفعة" onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={up} style="--dx:{dx}px">
		<div class="top">
			<button class="ic" onclick={() => (paused = !paused)} aria-label={paused ? 'شغّل' : 'وقّف'}>
				{#if paused}<svg viewBox="0 0 20 20" width="15" height="15"><path d="M7 4.5v11l9-5.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" /></svg>
				{:else}<svg viewBox="0 0 20 20" width="15" height="15"><path d="M7 4.5v11M13 4.5v11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>{/if}
			</button>
			<button class="ic x" onclick={done} aria-label="اقفل"><svg viewBox="0 0 20 20" width="15" height="15"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg></button>
			{#key u.id}
				<div class="art" class:paused>
					<svg viewBox="0 0 240 150" width="230" height="144" aria-hidden="true">
						<defs><filter id="wob"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="2.2" /></filter></defs>
						{#if art === 'paper'}
							<g filter="url(#wob)" fill="none" stroke="#f5f1e8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path class="d d1" pathLength="1" d="M70 18 C 110 15, 140 16, 160 17 L 176 33 C 177 60, 177 100, 175 130 C 140 132, 100 133, 68 131 C 66 100, 66 50, 70 18 Z" /><path class="d d2" pathLength="1" d="M160 17 C 161 24, 161 30, 160 33 C 166 33, 171 33, 176 33" /><path class="d d3" pathLength="1" d="M86 40 c 2 -6 12 -6 12 0 c 0 5 -12 12 -12 14 h 12 M108 36 c -6 0 -6 18 0 18 c 6 0 6 -18 0 -18 M116 40 c 2 -6 12 -6 12 0 c 0 5 -12 12 -12 14 h 12 M134 37 c 4 -4 12 -2 10 4 c -1 3 -5 4 -7 4 c 4 0 9 2 8 6 c -1 6 -10 6 -12 2" /><path class="d d4" pathLength="1" d="M86 72 C 110 71, 130 72, 154 72" /><path class="d d5" pathLength="1" d="M86 88 C 104 87, 120 88, 138 88 M86 104 C 98 103, 110 104, 120 104" /></g>
							<g class="dot" style="transform-origin:152px 106px"><circle cx="152" cy="106" r="15" fill="#d97757" /><path class="d d6" pathLength="1" d="M144 106.5 l 5.5 5.5 l 10 -11" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" /></g>
						{:else if art === 'target'}
							<g filter="url(#wob)" fill="none" stroke="#f5f1e8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path class="d d1" pathLength="1" d="M120 20 C 150 20, 172 44, 172 72 C 172 101, 148 124, 120 124 C 91 124, 68 100, 68 72 C 68 43, 92 20, 120 20 Z" /><path class="d d2" pathLength="1" d="M120 38 C 139 38, 154 53, 154 72 C 154 91, 139 106, 120 106 C 101 106, 86 91, 86 72 C 86 53, 101 38, 120 38 Z" /><path class="d d3" pathLength="1" d="M120 56 C 129 56, 136 63, 136 72 C 136 81, 129 88, 120 88 C 111 88, 104 81, 104 72 C 104 63, 111 56, 120 56 Z" /><path class="d d4" pathLength="1" d="M198 20 C 175 34, 150 50, 127 67" /><path class="d d5" pathLength="1" d="M198 20 l 3 -12 M198 20 l 12 -1 M190 25 l 3 -12 M190 25 l 12 -1" /></g>
							<g class="dot" style="transform-origin:120px 72px"><circle cx="120" cy="72" r="10" fill="#d97757" /><path class="d d6" pathLength="1" d="M115 72.5 l 3.5 3.5 l 6.5 -7" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" /></g>
						{:else if art === 'clock'}
							<g filter="url(#wob)" fill="none" stroke="#f5f1e8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path class="d d1" pathLength="1" d="M88 38 C 110 38, 128 56, 128 78 C 128 100, 110 118, 88 118 C 66 118, 48 100, 48 78 C 48 56, 66 38, 88 38 Z" /><path class="d d2" pathLength="1" d="M80 28 C 84 27, 92 27, 96 28 M88 28 L 88 38 M118 44 l 6 -6" /><path class="d d3" pathLength="1" d="M88 78 L 88 52" /><path class="d d4" pathLength="1" d="M88 78 L 106 88" /><path class="d d5" pathLength="1" d="M146 46 h 12 v 12 h -12 z M166 52 C 176 51, 186 52, 196 52 M146 74 h 12 v 12 h -12 z M166 80 C 174 79, 184 80, 192 80 M149 52 l 3 3 l 5 -6 M149 80 l 3 3 l 5 -6" /></g>
							<g class="dot" style="transform-origin:184px 108px"><circle cx="184" cy="108" r="14" fill="#d97757" /><path class="d d6" pathLength="1" d="M177 108.5 l 5 5 l 9 -10" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" /></g>
						{:else if art === 'mic'}
							<g filter="url(#wob)" fill="none" stroke="#f5f1e8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path class="d d1" pathLength="1" d="M108 30 C 108 20, 132 20, 132 30 L 132 70 C 132 80, 108 80, 108 70 Z" /><path class="d d2" pathLength="1" d="M96 64 C 96 94, 144 94, 144 64 M120 87 V 110 M104 112 C 112 111, 128 111, 136 112" /><path class="d d3" pathLength="1" d="M114 40 h 12 M114 50 h 12 M114 60 h 12" /><path class="d d4" pathLength="1" d="M82 48 C 74 60, 74 74, 82 86 M158 48 C 166 60, 166 74, 158 86" /><path class="d d5" pathLength="1" d="M68 38 C 56 58, 56 78, 68 98 M172 38 C 184 58, 184 78, 172 98" /></g>
							<g class="dot" style="transform-origin:178px 28px"><circle cx="178" cy="28" r="12" fill="#d97757" /><path class="d d6" pathLength="1" d="M175 22 L 185 28 L 175 34 Z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round" /></g>
						{:else}
							<g filter="url(#wob)" fill="none" stroke="#f5f1e8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path class="d d1" pathLength="1" d="M62 16 C 100 13, 150 14, 178 16 C 181 40, 181 92, 179 118 C 140 120, 96 121, 61 118 C 59 88, 59 44, 62 16 Z" /><path class="d d2" pathLength="1" d="M44 124 C 100 122, 150 122, 196 124 C 198 128, 196 132, 190 133 C 140 134, 98 134, 50 133 C 44 132, 42 128, 44 124 Z" /><path class="d d3" pathLength="1" d="M80 58 c 6 -2 9 -12 4 -13 c -6 -1 -6 10 -2 13 c 3 2 7 1 9 0 c 6 -2 9 -12 4 -13 c -6 -1 -6 10 -2 13 c 3 2 7 1 9 0 c 6 -2 9 -12 4 -13 c -6 -1 -6 10 -2 13 c 3 2 7 1 9 0 c 6 -2 9 -12 4 -13 c -6 -1 -6 10 -2 13 c 3 2 7 1 9 0 l 4 -1" /><path class="d d4" pathLength="1" d="M82 86 C 100 84, 118 85, 136 86" /><path class="d d5" pathLength="1" d="M82 100 C 94 99, 104 99, 114 100" /></g>
							<g class="dot" style="transform-origin:150px 56px"><circle cx="150" cy="56" r="17" fill="#d97757" />{#if exam}<path class="d d6" pathLength="1" d="M142 56.5 l 5.5 5.5 l 10 -11" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />{:else}<path class="d d6" pathLength="1" d="M150 65 V 48 M 143 54.5 L 150 47.5 L 157 54.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />{/if}</g>
						{/if}
					</svg>
					<span class="cap">{cap}</span>
				</div>
			{/key}
		</div>
		{#key u.id}
			<div class="tx">
				<small>الجديد في دُفعة{hit ? ` · ${hit.s.short}` : ''}</small>
				<b>{clean(u.title)}</b>
				<p>{u.body}</p>
			</div>
		{/key}
		<button class="go" onclick={last ? done : () => go(1)}>{last ? 'تمام' : 'التالي'}</button>
		<div class="row">
			{#if hit}<button class="sec" onclick={open}>افتحه دلوقتي</button>{/if}
			{#if list.length > 1}
				<div class="dots">{#each list as x, j (x.id)}<button class:on={j === k} onclick={() => (k = j)} aria-label="صفحة {j + 1} من {list.length}"></button>{/each}</div>
				<small class="cnt">{k + 1} من {list.length}</small>
			{/if}
		</div>
	</div>
{/if}

<style>
	.scrim { position: fixed; inset: 0; z-index: 60; background: rgba(0, 0, 0, 0.5); animation: f 300ms both; }
	@keyframes f { from { opacity: 0; } }
	.sheet { position: fixed; z-index: 61; inset: auto 0 0; max-width: 520px; margin: 0 auto; padding: 0 0 calc(var(--safe-b) + 18px); border-radius: 28px 28px 0 0; background: #262624; color: #f5f1e8; box-shadow: 0 -20px 60px -20px rgba(0, 0, 0, 0.6); display: grid; gap: 16px; animation: up var(--spring-d) var(--spring) both; }
	@keyframes up { from { transform: translateY(105%); } }
	.top { position: relative; padding: 50px 16px 18px; border-radius: 28px 28px 0 0; background: radial-gradient(70% 90% at 50% 40%, rgba(217, 119, 87, 0.16), transparent 70%), #2f2f2c; display: grid; justify-items: center; }
	.ic { position: absolute; top: 12px; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; color: #f5f1e8; background: rgba(255, 255, 255, 0.1); }
	.ic { inset-inline-end: 14px; }
	.ic.x { inset-inline: 14px auto; z-index: 1; }
	.art { display: grid; justify-items: center; gap: 12px; }
	.d { stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; animation-duration: 5s; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
	.d1 { animation-name: d1; } .d2 { animation-name: d2; } .d3 { animation-name: d3; } .d4 { animation-name: d4; } .d5 { animation-name: d5; } .d6 { animation-name: d6; }
	@keyframes d1 { 0% { stroke-dashoffset: 1; opacity: 0; } 1% { stroke-dashoffset: 1; opacity: 1; } 16%, 90% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0; } }
	@keyframes d2 { 0%, 12% { stroke-dashoffset: 1; opacity: 0; } 13% { stroke-dashoffset: 1; opacity: 1; } 22%, 90% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0; } }
	@keyframes d3 { 0%, 24% { stroke-dashoffset: 1; opacity: 0; } 25% { stroke-dashoffset: 1; opacity: 1; } 44%, 90% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0; } }
	@keyframes d4 { 0%, 44% { stroke-dashoffset: 1; opacity: 0; } 45% { stroke-dashoffset: 1; opacity: 1; } 51%, 90% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0; } }
	@keyframes d5 { 0%, 50% { stroke-dashoffset: 1; opacity: 0; } 51% { stroke-dashoffset: 1; opacity: 1; } 56%, 90% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0; } }
	@keyframes d6 { 0%, 66% { stroke-dashoffset: 1; opacity: 0; } 67% { stroke-dashoffset: 1; opacity: 1; } 74%, 90% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0; } }
	.dot { animation: dot 5s var(--bounce) infinite; }
	@keyframes dot { 0%, 57% { transform: scale(0); opacity: 0; } 66%, 90% { transform: scale(1); opacity: 1; } 100% { transform: scale(1); opacity: 0; } }
	.cap { padding: 5px 13px; border-radius: 99px; font-size: 13px; font-weight: 600; color: #f0a582; background: #5b2c1d; animation: cap 5s ease-out infinite; }
	@keyframes cap { 0%, 70% { opacity: 0; transform: translateY(6px); } 78%, 92% { opacity: 1; transform: none; } 100% { opacity: 0; } }
	.paused .d, .paused .dot, .paused .cap { animation-play-state: paused; }
	.tx { display: grid; gap: 4px; padding: 0 20px; animation: tx 500ms var(--spring) both; translate: calc(var(--dx) * 0.4) 0; }
	.sheet { touch-action: pan-y; }
	@keyframes tx { from { opacity: 0; transform: translateY(8px); } }
	.tx small { color: rgba(245, 241, 232, 0.6); font-size: 13px; }
	.tx b { font-size: 24px; line-height: 1.3; }
	.tx p { margin: 0; color: rgba(245, 241, 232, 0.72); font-size: 15px; line-height: 1.6; }
	.go { margin: 4px 20px 0; padding: 15px; border-radius: 99px; font-size: 17px; font-weight: 700; color: #1f1f1d; background: #f5f1e8; transition: transform 300ms var(--snap); }
	.go:active { transform: scale(0.96); }
	.row { display: flex; align-items: center; justify-content: center; gap: 14px; flex-wrap: wrap; padding: 0 20px; }
	.sec { font-size: 14.5px; font-weight: 600; color: #f0a582; padding: 4px 6px; }
	.cnt { font-size: 12.5px; color: rgba(245, 241, 232, 0.55); }
	.dots { display: flex; justify-content: center; gap: 7px; }
	.dots button { width: 7px; height: 7px; border-radius: 99px; background: rgba(245, 241, 232, 0.3); transition: width 400ms var(--spring), background 300ms; }
	.dots button.on { width: 20px; background: #f5f1e8; }
	@media (prefers-reduced-motion: reduce) { .d { stroke-dashoffset: 0; opacity: 1; animation: none; } .dot, .cap { animation: none; } }
	:global([data-calm]) .d { stroke-dashoffset: 0; opacity: 1; animation: none; }
	:global([data-calm]) .dot, :global([data-calm]) .cap { animation: none; }
</style>
