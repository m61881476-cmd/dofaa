<script lang="ts">
	import Onboarding from '#lib/onboarding/Onboarding.svelte';
	import Gate from '#lib/components/Gate.svelte';
	import Main from '#lib/components/Main.svelte';
	import { app } from '#lib/app.svelte.ts';
	import { onMount } from 'svelte';
	/* الصفحة الجاهزة مابتعرفش الطالب مسجّل ولا لأ، فبنستنى الموبايل يقرا بياناته بدل ما شاشة البداية تلمع لكل الناس */
	let ready = $state(false);
	onMount(() => { ready = true; });
</script>

{#if !ready}<!-- لسه بيفتح -->
{:else if app.stage === 'onboarding'}<Onboarding />
{:else if app.stage === 'gate'}<Gate />
{:else}<Main />{/if}
