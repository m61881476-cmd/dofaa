<!-- البوابة: «قولّي اسمك». الخانة متعرّفة إنها اسم شهرة مش حساب، عشان الموبايل مايعرضش باسوردات ولا جهات اتصال. -->
<script lang="ts">
	import Character from './Character.svelte';
	import { cleanName } from '#lib/store.ts';
	import { app } from '#lib/app.svelte.ts';
	let v = $state('');
	const ok = $derived(cleanName(v).length >= 2);
	let input: HTMLInputElement;
	$effect(() => { setTimeout(() => input?.focus(), 450); });
	const go = (e: SubmitEvent) => { e.preventDefault(); if (ok) app.setName(cleanName(v)); };
</script>

<form class="gate" onsubmit={go} autocomplete="off">
	<div class="chars">
		<div class="pop"><Character who="sanad" size={70} /></div>
		<div class="pop" style="--i:1"><Character who="wanas" size={62} /></div>
	</div>
	<h1 class="rise" style="--i:2">نناديك بإيه؟</h1>
	<p class="rise" style="--i:3">اسمك بيفضل على موبايلك بس.</p>
	<input bind:this={input} bind:value={v} class="rise" style="--i:4" placeholder="اسمك" aria-label="اسمك"
		type="text" name="dofaa-nick" id="dofaa-nick" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false"
		enterkeyhint="go" inputmode="text" maxlength="30" data-1p-ignore data-lpignore="true" data-form-type="other" />
	<button class="btn-main rise" style="--i:5" disabled={!ok}>يلا بينا</button>
</form>

<style>
	.gate { position: fixed; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px 24px calc(var(--safe-b) + 24px); background: var(--bg); text-align: center; }
	.chars { display: flex; gap: 14px; align-items: flex-end; margin-bottom: 6px; }
	h1 { margin: 0; font-size: 28px; font-weight: 700; }
	p { margin: 0 0 8px; color: var(--fg2); }
	input { width: 100%; max-width: 360px; height: 54px; border-radius: 16px; border: 0; background: var(--bg2); box-shadow: 0 0 0 1px var(--sep); padding: 0 18px; font-size: 18px; text-align: center; outline: none; transition: box-shadow 300ms; }
	input:focus { box-shadow: 0 0 0 2px var(--accent); }
	.btn-main { max-width: 360px; }
	.btn-main:disabled { opacity: 0.35; }
</style>
