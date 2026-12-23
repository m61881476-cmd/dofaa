/* كل حركة ليها لحظة: إمتى يظهر أنهي مشهد فوق المحادثة، والكلام اللي عليه.
   ملف من غير DOM عشان يتجرّب لوحده. */
import type { SceneId } from './px/stage.ts';
import type { Subject } from './finals.ts';
import { current, lastDone } from './brief.ts';

/** t: سطر العيلة على الشاشة. when: إمتى المشهد ده بييجي (بيبان في الألبوم) */
export const MOMENTS: Record<SceneId, { name: string; t: string; when: string }> = {
	sky: { name: 'نزلنا عليك', t: 'وصلنا! إحنا عيلة دُفعة', when: 'أول مرة تدخل المحادثة' },
	adventure: { name: 'مغامرة الصبح', t: 'صباحو! يلا على أول موضوع', when: 'الصبح بدري، من 5 لـ 8' },
	coffee: { name: 'قهوة ولابتوب', t: 'قهوتنا جاهزة، وإنت؟', when: 'الصبح، من 8 لـ 11' },
	focus: { name: 'وضع التركيز', t: 'سماعات على الودان، وتركيز', when: 'الضهر، من 11 لـ 2' },
	kitchen: { name: 'الشيف سَنَد والشيف وَنَس', t: 'اتغدّى الأول، المخ بيجوع', when: 'وقت الغدا، من 2 لـ 4' },
	ball: { name: 'ماتش الجمعة', t: 'الجمعة: شوط لعب وشوط مذاكرة', when: 'الجمعة العصر، من 3 لـ 5' },
	wave: { name: 'ركوب الموجة', t: 'اركب الموجة، نص ساعة وتخلص', when: 'العصر، من 4 لـ 6' },
	blossom: { name: 'تحت الشجرة', t: 'قعدة هادية، ومراجعة خفيفة', when: 'المغرب، من 6 لـ 7' },
	tea: { name: 'شاي بالنعناع', t: 'اشرب شاي ويلا نذاكر سوا', when: 'بليل قبل المذاكرة، من 7 لـ 10' },
	read: { name: 'جنب المدفأة', t: 'كتاب ودفا، وآخر موضوع', when: 'بليل، من 10 لـ 12' },
	nap: { name: 'نمت على الكتاب', t: 'الكتاب مش مخدة، قوم نام', when: 'بعد نص الليل، من 12 لـ 2' },
	sleep: { name: 'تصبح على خير', t: 'ششش… النوم جزء من المذاكرة', when: 'الفجر، من 2 لـ 5' },
	wizard: { name: 'ليلة الامتحان', t: 'مفيش سحر، في مراجعة أخيرة', when: 'الليلة اللي قبل الامتحان' },
	suit: { name: 'بدلة الامتحان', t: 'لبسنا ونزلنا معاك. بالتوفيق', when: 'صباح يوم الامتحان' },
	disco: { name: 'خلّصنا!', t: 'خلصت الامتحان؟ يبقى نرقص', when: 'بعد كل امتحان، من 12 الضهر' },
	rocket: { name: 'انطلاق', t: 'مادة جديدة: 3، 2، 1…', when: 'أول يوم في كل مادة' },
	laptop: { name: 'شغالين عليها', t: 'المادة بتتجهز، وبنكتب أهو', when: 'لما المادة لسه بتتجهز' },
	hoodie: { name: 'كنت فين؟', t: 'يومين من غيرك؟ ماشي…', when: 'لما تغيب يومين' },
	clue: { name: 'المحققين', t: 'هنمسك كل غلطة بالعدسة', when: 'لما تراجع غلطاتك في أي امتحان' },
	wallet: { name: 'المحفظة', t: 'الاشتراك؟ 99 جنيه للترم', when: 'لما تسأل عن الاشتراك' }
};

const DAY = 86_400_000;
const midnight = (d: Date | number) => new Date(d).setHours(0, 0, 0, 0);
export const daysTo = (s: Subject, now: Date) => Math.round((midnight(new Date(s.exam)) - midnight(now)) / DAY);

export type Ctx = { /** أول مرة خالص */ first?: boolean; /** غاب كام يوم */ gap?: number; /** المادة الحالية بتتجهز */ prep?: boolean };
/** أهم حاجة بتكسب: أول مرة، بعدها يوم الامتحان، بعدها الغياب، بعدها ليلة الامتحان، وبعدها الساعة */
export function sceneFor(now: Date, c: Ctx = {}): SceneId {
	const h = now.getHours(), cur = current(now.getTime()), done = lastDone(now.getTime());
	if (c.first) return 'sky';
	if (h >= 2 && h < 5) return 'sleep';
	if (h < 2) return 'nap';
	if (done && midnight(new Date(done.exam)) === midnight(now)) return 'disco';
	if (cur && daysTo(cur, now) === 0) return 'suit';
	if ((c.gap ?? 0) >= 2) return 'hoodie';
	if (cur && daysTo(cur, now) === 1 && h >= 17) return 'wizard';
	if (c.prep && h >= 10 && h < 17) return 'laptop';
	if (done && cur && midnight(now) - midnight(new Date(done.exam)) === DAY && h >= 8 && h < 17) return 'rocket';
	if (now.getDay() === 5 && (h === 15 || h === 16)) return 'ball';
	return h < 8 ? 'adventure' : h < 11 ? 'coffee' : h < 14 ? 'focus' : h < 16 ? 'kitchen' : h < 18 ? 'wave' : h < 19 ? 'blossom' : h < 22 ? 'tea' : 'read';
}
