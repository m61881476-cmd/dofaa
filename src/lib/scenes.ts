/* أنهي مشهد يظهر فوق المحادثة وإمتى، والسطر اللي عليه. مشهد واحد في كل فتحة.
   ملف من غير DOM عشان يتجرّب لوحده. */
import type { SceneId } from './px/stage.ts';
import type { Subject } from './finals.ts';
import { current, lastDone } from './brief.ts';

/** السطر اللي على المشهد */
export const LINES: Record<SceneId, string> = {
	sky: 'وصلنا! يلا نذاكر',
	adventure: 'صباحو! يلا على أول موضوع',
	coffee: 'قهوتنا جاهزة، وإنت؟',
	focus: 'سماعات على الودان، وتركيز',
	kitchen: 'اتغدّى الأول، المخ بيجوع',
	ball: 'الجمعة: شوط لعب وشوط مذاكرة',
	wave: 'اركب الموجة، نص ساعة وتخلص',
	blossom: 'قعدة هادية، ومراجعة خفيفة',
	tea: 'اشرب شاي ويلا نذاكر سوا',
	read: 'كتاب ودفا، وآخر موضوع',
	nap: 'الكتاب مش مخدة، قوم نام',
	sleep: 'ششش… النوم جزء من المذاكرة',
	wizard: 'مفيش سحر، في مراجعة أخيرة',
	suit: 'لبسنا ونزلنا معاك. بالتوفيق',
	disco: 'خلصت الامتحان؟ يبقى نرقص',
	rocket: 'مادة جديدة: 3، 2، 1…',
	snow: 'راجل تلج صغير، ونكمّل مذاكرة',
	laptop: 'المادة بتتجهز، وبنكتب أهو',
	hoodie: 'يومين من غيرك؟ ماشي…',
	clue: 'هنمسك كل غلطة بالعدسة',
	wallet: 'الاشتراك؟ 99 جنيه للترم',
	tree: 'استراحة تحت الشجرة، وبعدين نكمّل',
	onsen: 'ميّة سخنة وفصلة، وبعدها مراجعة',
	music: 'أغنية واحدة بس، وبعدين نذاكر',
	walk: 'مشوار صغير يفوّق، وراجعين',
	home: 'لبس البيت ودفا، وموضوع واحد كمان',
	cook: 'الأكل قرّب يخلص، وإنت قرّبت تخلص',
	gym: 'المخ عضلة برضه، مرّنه',
	ramen: 'رامن وبعدين ملخص… اتفقنا؟',
	icecream: 'آيس كريم لبطل اليوم',
	cat: 'ضيفة صغيرة جت تذاكر معانا',
	pillow: 'غفوة صغيرة وفوق، المراجعة مستنية',
	flag: 'المراجعة النهائية: آخر لفة!'
};

/** اللي بيلفّوا عليها لما تدوس «غيّر اللبس»: الأطقم الأول */
export const CLOSET: SceneId[] = ['walk', 'home', 'cook', 'onsen', 'ramen', 'icecream', 'gym', 'tree', 'music', 'cat', 'pillow', 'flag', 'snow', 'kitchen', 'suit', 'wizard', 'hoodie', 'disco', 'adventure', 'read', 'blossom', 'sleep', 'focus', 'clue', 'nap', 'ball', 'wave', 'rocket', 'sky'];
export const nextLook = (id: SceneId): SceneId => CLOSET[(CLOSET.indexOf(id) + 1) % CLOSET.length];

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
	if (h === 17 && [11, 0, 1].includes(now.getMonth())) return 'snow';
	if (cur && daysTo(cur, now) === 1 && h >= 9) return 'flag';
	/* كل فتحة ليها أكتر من مشهد، وبيتبدّلوا باليوم عشان ميزهقوش */
	const k = now.getDate(), pick = (...a: SceneId[]) => a[k % a.length];
	return h < 8 ? pick('adventure', 'walk') : h < 11 ? pick('coffee', 'music') : h < 14 ? pick('focus', 'gym', 'cat') : h < 16 ? pick('kitchen', 'cook', 'ramen')
		: h < 18 ? pick('wave', 'icecream') : h < 19 ? pick('blossom', 'tree') : h < 22 ? pick('tea', 'home', 'onsen') : pick('read', 'pillow');
}
