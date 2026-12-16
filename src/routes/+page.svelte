<script lang="ts">
	import Splash from '#lib/components/Splash.svelte';
	import Onboarding from '#lib/onboarding/Onboarding.svelte';
	import Gate from '#lib/components/Gate.svelte';
	import Main from '#lib/components/Main.svelte';
	import { app } from '#lib/app.svelte.ts';
</script>

{#if app.stage === 'splash'}<Splash done={() => app.afterSplash()} />
{:else if app.stage === 'onboarding'}<Onboarding />
{:else if app.stage === 'gate'}<Gate />
{:else}<Main />{/if}
