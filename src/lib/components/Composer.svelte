<!-- خانة الكتابة (زي Claude): كبسولة ناعمة فيها ➕ ومايك، وزرار الإرسال بيظهر دايرة لما تكتب.
     بتكبر لحد 5 سطور. متعرّفة إنها رسالة، فمفيش شريط باسوردات فوق الكيبورد. -->
<script lang="ts">
	let { onsend, onrecord, onplus, onvoice }: { onsend: (t: string) => void; onrecord: () => void; onplus: () => void; onvoice: () => void } = $props();
	let v = $state('');
	let ta: HTMLTextAreaElement;
	const has = $derived(v.trim().length > 0);
	const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 5 * 22 + 16) + 'px'; };
	function send() {
		const t = v.trim();
		if (!t) return;
		onsend(t);
		v = '';
		requestAnimationFrame(grow);
		ta.focus();
	}
	const key = (e: KeyboardEvent) => {
		/* على الكمبيوتر Enter بيبعت وShift+Enter سطر جديد. على الموبايل زرار «إرسال» */
		if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover: hover)').matches) { e.preventDefault(); send(); }
	};
</script>

<div class="composer">
	<div class="pill">
		<button class="ic plus" onclick={onplus} aria-label="الأسئلة">
			<svg width="20" height="20" viewBox="0 0 20 20"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
		</button>
		<textarea bind:this={ta} bind:value={v} oninput={grow} onkeydown={key} rows="1" placeholder="اكتب لسَنَد…" aria-label="رسالة"
			name="message" autocomplete="off" autocorrect="on" autocapitalize="sentences" spellcheck="true" enterkeyhint="send" inputmode="text"
			data-1p-ignore data-lpignore="true" data-form-type="other"></textarea>
		{#if has}
			<button class="send" onclick={send} aria-label="إرسال">
				<svg width="18" height="18" viewBox="0 0 18 18"><path d="M9 14.5V4M4.5 8.5L9 4l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" /></svg>
			</button>
		{:else}
			<button class="ic mic" onclick={onvoice} aria-label="كلّم سَنَد بالصوت">
				<svg width="20" height="20" viewBox="0 0 20 20"><rect x="7" y="2.5" width="6" height="10" rx="3" fill="none" stroke="currentColor" stroke-width="1.7" /><path d="M4.5 9.5a5.5 5.5 0 0011 0M10 15v2.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /></svg>
			</button>
		{/if}
	</div>
	<button class="rec" onclick={onrecord} aria-label="سجّل المحاضرة">
		<span class="bars"><i></i><i></i><i></i><i></i></span>
	</button>
</div>

<style>
	.composer { display: flex; align-items: flex-end; gap: 8px; padding: 0 12px; }
	.pill { flex: 1; min-width: 0; display: flex; align-items: flex-end; gap: 2px; min-height: 48px; padding: 5px; border-radius: 26px; background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep), 0 6px 22px -10px rgba(0, 0, 0, 0.25); }
	textarea { flex: 1; min-width: 0; width: 0; resize: none; border: 0; outline: none; background: none; padding: 9px 6px; font-size: 16.5px; line-height: 22px; max-height: 126px; min-height: 38px; }
	textarea::placeholder { color: var(--fg3); }
	.ic { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; color: var(--fg2); flex: none; transition: transform 300ms var(--snap); }
	.ic:active { transform: scale(0.88); }
	.send { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: var(--btn); color: var(--btn-ink); flex: none; animation: pop 500ms var(--bounce) both; }
	.rec { width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; background: var(--btn); color: var(--btn-ink); flex: none; box-shadow: 0 6px 22px -10px rgba(0, 0, 0, 0.4); transition: transform 300ms var(--snap); }
	.rec:active { transform: scale(0.9); }
	.bars { display: flex; gap: 2.5px; align-items: center; height: 18px; }
	.bars i { width: 2.5px; border-radius: 2px; background: currentColor; }
	.bars i:nth-child(1) { height: 7px; } .bars i:nth-child(2) { height: 16px; } .bars i:nth-child(3) { height: 11px; } .bars i:nth-child(4) { height: 6px; }
</style>
