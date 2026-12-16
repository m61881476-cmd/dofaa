# دُفعة — Dofaa

رفيق المذاكرة لطلبة سنة تانية تجارة في مصر، أخت **مذاكِر**، ومعاها **سَنَد** و**وَنَس**.

- الخطة كاملة: [`docs/PLAN.md`](docs/PLAN.md)
- الهوية واللوجو: [`docs/brand/`](docs/brand/)
- الرابط: https://m61881476-cmd.github.io/dofaa/

## التشغيل

```bash
npm install
npm run dev      # تشغيل محلي
npm test         # الاختبارات
npm run check    # فحص TypeScript
BASE_PATH=/dofaa npm run build   # نفس بناء GitHub Pages
```

## ملاحظات تقنية

- SvelteKit 3 + Svelte 5 (runes) + TypeScript، موقع ثابت (adapter-static).
- مفيش `$lib` في SvelteKit 3: الاستيراد بـ `#lib/...` (معرّف في `imports` جوه `package.json`).
- الـ Service Worker في `src/service-worker.ts` (أوفلاين + إشعارات + علامة على أيقونة التطبيق).
- النشر تلقائي على GitHub Pages مع كل push على `main` (`.github/workflows/deploy.yml`).
- الأيقونات بتتولد بـ `scripts/icons.cjs` (Playwright).
