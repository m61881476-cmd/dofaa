<!-- آخر الأخبار (من نفس أخبار مذاكِر): كارت لكل خبر، بيفتح نقطه. الكلام بيتعرض كنص بس (من غير HTML) -->
<script lang="ts">
	import { asset } from '$app/paths';
	type N = { id: string; date: string; icon?: string; title: string; short?: string; points?: [string, string][]; year?: number };
	let items = $state<N[]>([]);
	let open = $state<string | null>(null);
	$effect(() => {
		fetch(asset('data/news.json')).then((r) => (r.ok ? r.json() : { items: [] })).then((d: { items?: N[] }) => {
			items = (d.items ?? []).filter((x) => typeof x.title === 'string').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
		}).catch(() => {});
	});
	/* بيحوّل <b>…</b> لقطع عريضة، ويشيل أي وسم تاني: مفيش innerHTML خالص */
	function parts(s: string): { t: string; b: boolean }[] {
		const out: { t: string; b: boolean }[] = [];
		const clean = (x: string) => x.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
		String(s).split(/(<b>.*?<\/b>)/g).forEach((p) => { if (!p) return; const b = p.startsWith('<b>'); out.push({ t: clean(p), b }); });
		return out;
	}
	const ago = (d: string) => { const n = Math.round((Date.now() - new Date(d).getTime()) / 86_400_000); return n <= 0 ? 'النهارده' : n === 1 ? 'امبارح' : `من ${n} ${n <= 10 ? 'أيام' : 'يوم'}`; };
</script>

{#if items.length}
	<h2>آخر الأخبار 📣</h2>
	<div class="news">
		{#each items as n (n.id)}
			<button class="card" class:open={open === n.id} onclick={() => (open = open === n.id ? null : n.id)} aria-expanded={open === n.id}>
				<div class="top"><span class="ic">{n.icon ?? '📣'}</span><span class="tx"><b>{parts(n.title).map((p) => p.t).join('')}</b><small>{ago(n.date)}</small></span></div>
				{#if n.short}<p>{n.short}</p>{/if}
				{#if open === n.id && n.points}
					<ul>{#each n.points as [e, t]}<li><span>{e}</span><span>{#each parts(t) as p}{#if p.b}<b>{p.t}</b>{:else}{p.t}{/if}{/each}</span></li>{/each}</ul>
				{/if}
			</button>
		{/each}
	</div>
{/if}

<style>
	h2 { font-size: 20px; margin: 24px 4px 10px; }
	.news { display: grid; gap: 10px; }
	.card { display: block; width: 100%; text-align: start; padding: 13px 14px; border-radius: var(--r-lg); background: var(--bg2); box-shadow: 0 0 0 0.5px var(--sep); transition: transform 300ms var(--snap); }
	.card:active { transform: scale(0.985); }
	.top { display: flex; gap: 10px; align-items: center; }
	.ic { width: 36px; height: 36px; border-radius: 11px; background: var(--fill2); display: grid; place-items: center; font-size: 18px; flex: none; }
	.tx { display: grid; }
	.tx b { font-size: 15px; }
	.tx small { color: var(--fg2); font-size: 12px; }
	p { margin: 8px 0 0; font-size: 14px; color: var(--fg2); line-height: 1.6; }
	ul { list-style: none; margin: 10px 0 0; padding: 0; display: grid; gap: 8px; animation: rise var(--spring-d) var(--spring) both; }
	li { display: flex; gap: 8px; font-size: 14px; line-height: 1.6; }
	li b { font-weight: 700; }
</style>
