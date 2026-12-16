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
- المراجعات النهائية في `static/finals/` (منسوخة زي ما هي من مذاكِر)، وقايمتها ومواعيد الامتحانات في `src/lib/finals.ts`.

## نشر ملخص محاضرة (لمحمد)

الطالب بيبعت المحاضرة على واتساب ومعاها كود زي `L-ABCD`. اعمل ملف JSON فيه الملخص والأسئلة:

```json
{ "subject": "المحاسبة", "summary": "الملخص…", "quiz": [{ "q": "السؤال", "o": ["أ", "ب", "ج"], "a": 1 }] }
```

```bash
node tools/lecture.cjs add L-ABCD ملخص.json
git add static/data/lectures.json && git commit -m "ملخص محاضرة" && git push
```

أول ما الطالب يفتح دُفعة هيجيله «محاضرتك جاهزة» وامتحان وَنَس عليها.
