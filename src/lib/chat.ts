/* ردود سَنَد ووَنَس بالمنطق (زي مذاكِر): قواعد على كلام الطالب. شكلها ذكاء اصطناعي، بس كلها مكتوبة هنا. */

export type Who = 'sanad' | 'wanas';
export type Reply = { who: Who; text: string; reaction?: { who: Who; emoji: string } };

/** توحيد الكلام عشان المطابقة: من غير تشكيل، أ/إ/آ = ا، ى = ي، ة = ه */
export function norm(s: string): string {
	return String(s ?? '')
		.toLowerCase()
		.replace(/[ً-ٰٟـ]/g, '')
		.replace(/[أإآٱ]/g, 'ا')
		.replace(/ى/g, 'ي')
		.replace(/ة/g, 'ه')
		.replace(/\s+/g, ' ')
		.trim();
}

export function welcome(name: string): Reply[] {
	const n = name ? ` يا ${name}` : '';
	return [
		{ who: 'sanad', text: `أهلًا${n} 👋 أنا سَنَد، وهكون معاك طول الترم: أشرحلك، وأكتبلك محاضراتك وإنت قاعد فيها، وأفكّرك بامتحاناتك قبل ما تنسى. اكتبلي أي حاجة، أو دوس 🎙️ وإنت في المحاضرة.` },
		{ who: 'wanas', text: 'وأنا وَنَس 👋 همتحنك وأشجعك، ولو تعبت أو زهقت قولّي وأنا معاك 🤍' }
	];
}

type Rule = { re: RegExp; r: (name: string) => Reply };
const RULES: Rule[] = [
	{ re: /(شكرا|متشكر|تسلم|ميرسي|thank|ربنا يخليك)/, r: (n) => ({ who: 'wanas', text: `العفو${n ? ' يا ' + n : ''} 🤍 إحنا هنا عشانك.`, reaction: { who: 'wanas', emoji: '🫶' } }) },
	{ re: /(ههه|هههه|😂|🤣|lol|هاها)/, r: () => ({ who: 'wanas', text: 'ههههه 😂 بس بعد الضحك نذاكر يا معلم.', reaction: { who: 'wanas', emoji: '😂' } }) },
	{ re: /(تعبان|تعبانه|زهقت|زهقان|مش قادر|خايف|خايفه|قلقان|مضغوط)/, r: (n) => ({ who: 'wanas', text: `خد نفس كده${n ? ' يا ' + n : ''} 🤍 كلنا بنتعب. ذاكر حتة صغيرة دلوقتي، 10 دقايق بس، وأنا هفرح بيك أول ما تخلص.`, reaction: { who: 'wanas', emoji: '🫂' } }) },
	{ re: /(خلصت|ذاكرت|حليت|قفلت)/, r: () => ({ who: 'wanas', text: 'عاش!! 🔥 كده إنت ماشي صح. كمّل وأنا وراك.', reaction: { who: 'wanas', emoji: '🔥' } }) },
	{ re: /(امتحني|امتحان|اختبرني|اسئله|سؤال)/, r: () => ({ who: 'wanas', text: 'الامتحانات والأسئلة نازلة في التحديث الجاي 🎯 أول ما تنزل هبدأ أمتحنك على طول.', reaction: { who: 'wanas', emoji: '🎯' } }) },
	{ re: /(سجل|تسجيل|محاضره|المحاضره|الدكتور)/, r: () => ({ who: 'sanad', text: 'تسجيل المحاضرة جاي قريب 🎙️ هتدوس على المايك وأنا أكتب اللي الدكتور بيقوله وهو بيتقال، وبعدها تبعتها لمحمد بدوسة.', reaction: { who: 'sanad', emoji: '🎙️' } }) },
	{ re: /(مراجعه|ملخص|اذاكر|نذاكر)/, r: () => ({ who: 'sanad', text: 'المراجعات النهائية لكل مادة نازلة في التحديث الجاي 📚 وهنذاكرها مع بعض حتة حتة.', reaction: { who: 'sanad', emoji: '📚' } }) },
	{ re: /(السلام|سلام عليكم|اهلا|ازيك|هاي|hi|hello|صباح|مساء)/, r: (n) => ({ who: 'sanad', text: `أهلًا بيك${n ? ' يا ' + n : ''} 🙌 عامل إيه النهارده؟ ناوي تذاكر إيه؟`, reaction: { who: 'sanad', emoji: '👋' } }) }
];

export function reply(text: string, name = ''): Reply {
	const t = norm(text);
	for (const rule of RULES) if (rule.re.test(t)) return rule.r(name);
	return { who: 'sanad', text: 'لسه بتعلّم 😅 وكل يوم هفهم أكتر. جرّب تقولّي «سجّل محاضرة» أو «امتحني»، أو قولّي عامل إيه.' };
}

/** مدة «بيكتب…» على قد طول الرد */
export const typingMs = (text: string) => Math.min(2200, 500 + text.length * 14);
