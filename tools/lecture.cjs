#!/usr/bin/env node
/* أداة محمد لنشر ملخص وامتحان محاضرة:
     node tools/lecture.cjs add L-ABCD ملف.json
   ملف.json فيه: { "subject": "المحاسبة", "summary": "الملخص…", "quiz": [ { "q": "السؤال", "o": ["أ","ب","ج"], "a": 1 } ] }
   (a = رقم الإجابة الصح من 0). بعد كده: git add static/data/lectures.json && git commit && git push
   وأول ما الطالب يفتح دُفعة هيجيله «محاضرتك جاهزة».
     node tools/lecture.cjs list        ← المحاضرات المنشورة
     node tools/lecture.cjs remove L-ABCD */
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'static', 'data', 'lectures.json');
const db = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const [cmd, code, src] = process.argv.slice(2);
const fail = (m) => { console.error('❌ ' + m); process.exit(1); };
const write = () => fs.writeFileSync(FILE, JSON.stringify(db, null, 1) + '\n');

if (cmd === 'add') {
	if (!/^L-[A-Z0-9]{4}$/.test(code || '')) fail('الكود لازم يكون زي L-ABCD (موجود في رسالة الطالب)');
	if (!src || !fs.existsSync(src)) fail('محتاج ملف JSON فيه الملخص والأسئلة');
	const x = JSON.parse(fs.readFileSync(src, 'utf8'));
	if (typeof x.summary !== 'string' || !x.summary.trim()) fail('الملخص فاضي');
	if (!Array.isArray(x.quiz)) fail('quiz لازم تبقى list');
	x.quiz.forEach((q, i) => {
		if (typeof q.q !== 'string' || !Array.isArray(q.o) || q.o.length < 2 || !Number.isInteger(q.a) || q.a < 0 || q.a >= q.o.length) fail(`السؤال رقم ${i + 1} ناقص أو الإجابة غلط`);
	});
	db.items = db.items.filter((i) => i.code !== code);
	db.items.push({ code, subject: x.subject || '', summary: x.summary.trim(), quiz: x.quiz, at: new Date().toISOString() });
	write();
	console.log(`✅ اتنشرت ${code} (${x.quiz.length} سؤال). اعمل push وخلاص.`);
} else if (cmd === 'remove') {
	db.items = db.items.filter((i) => i.code !== code); write(); console.log('🗑️ اتشالت ' + code);
} else if (cmd === 'list') {
	for (const i of db.items) console.log(i.code, i.subject, i.quiz.length + ' سؤال', i.at);
} else console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 10).join('\n'));
