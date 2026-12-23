import { now } from './clock.ts';
import { load, save } from './store.ts';
import type { Reply, Track } from './chat.ts';
import type { Card } from './brief.ts';
import type { Update } from './updates.ts';
import type { SceneId } from './px/stage.ts';

export type Stage = 'onboarding' | 'gate' | 'main';
export type Tab = 'chat' | 'study' | 'lectures' | 'rank';

const ONBOARD_V = 2;

/* حالة التطبيق كلها في مكان واحد */
class AppState {
	tab = $state<Tab>('chat');
	name = $state<string>(load('name', ''));
	/** نسخة شاشات البداية: لما تتغير، حتى اللي مسجّل قبل كده بيشوفها مرة */
	onboarded = $state<boolean>(load<number>('onboardV', 0) >= ONBOARD_V);
	/* التطبيق بيفتح على طول من غير شاشة بداية */
	stage = $state<Stage>(!this.onboarded ? 'onboarding' : !this.name ? 'gate' : 'main');
	/** الشخصيات فوق: سَنَد بيتكلم أو وَنَس */
	speaker = $state<'sanad' | 'wanas'>('sanad');
	status = $state<string>('');
	mood = $state<'idle' | 'happy' | 'think'>('idle');
	/** رسايل مستنية سَنَد أو وَنَس يقولوها في الشات (من التسجيل أو المحاضرات الجاهزة) */
	queue = $state<Reply[]>([]);
	/** كروت رسايل مستنية تظهر في الشات (بعد الامتحان، الجديد) */
	cards = $state<Card[]>([]);
	/** كارت المادة الحالية اللي فوق الشات على طول */
	focus = $state<Card | undefined>(undefined);
	/** شاشة التسجيل والبروفايل */
	recorder = $state(false);
	profile = $state(false);
	/** قايمة الأسئلة، والسؤال اللي اتداس عليه منها */
	menu = $state(false);
	/** «الجديد في دُفعة»: الشيت اللي بيطلع لما حاجة تنزل، والحاجة اللي هتتفتح في المذاكرة */
	whatsNew = $state<Update[]>([]);
	/** شيت الإطلاق الكبير (update فيه big) */
	launch = $state<Update | null>(null);
	/** امتحان أو مراجعة مفتوحين دلوقتي؟ الهدية بتستنى لحد ما تقفلهم */
	viewing = $state(false);
	openItem = $state('');
	/** شاشة الشكر (سَنَد بلبسه الجديد + التقييم + الأرقام) */
	thanks = $state(false);
	/** بيزيد لما المحادثة تبدأ من جديد (رجعت للتطبيق بعد غياب) */
	chatKey = $state(0);
	ask = $state('');
	/** الطالب اتكلم في الفتحة دي؟ يبقى مانقاطعوش برسايل من عندنا */
	talked = false;
	/** المشهد اللي في المحادثة: بيظهر كل ما التطبيق يتفتح */
	scene = $state<SceneId | ''>('');
	/** المشهد بيقعد بعد أنهي رسالة: 0 = فوق خالص، -1 = المحادثة تحدد (بعد آخر كلام قديم، عشان يبان قدامك) */
	sceneAfter = $state(-1);
	show(id: SceneId) { this.scene = id; this.sceneAfter = -1; }
	/** مشاهد المواقف (المحفظة، العدسة): مرة واحدة في اليوم */
	play(id: SceneId) {
		const day = now().toDateString(), s = load<{ day: string; ids: SceneId[] }>('shown', { day: '', ids: [] }), ids = s.day === day ? s.ids : [];
		if (ids.includes(id)) return;
		save('shown', { day, ids: [...ids, id] }); this.show(id);
	}
	/** انتظام ولا انتساب */
	track = $state<Track>(load('track', ''));
	setTrack(t: Track) { this.track = t; save('track', t); }
	/** تفضيلات: إظهار خطوات التفكير، وحركة أقل */
	thinkOn = $state<boolean>(load('thinkOn', true));
	calm = $state<boolean>(load('calm', false));
	/** المكالمة الصوتية: يقرا الردود بصوت، وسرعة الصوت */
	speakOn = $state<boolean>(load('speakOn', true));
	fastVoice = $state<boolean>(load('fastVoice', false));
	setPref(k: 'thinkOn' | 'calm' | 'speakOn' | 'fastVoice', v: boolean) { this[k] = v; save(k, v); }
	signOut() { this.name = ''; save('name', ''); this.stage = 'gate'; }

	afterSplash() {
		this.stage = !this.onboarded ? 'onboarding' : !this.name ? 'gate' : 'main';
	}
	finishOnboarding() {
		this.onboarded = true;
		save('onboardV', ONBOARD_V);
		this.stage = this.name ? 'main' : 'gate';
	}
	setName(n: string) {
		this.name = n;
		save('name', n);
		this.stage = 'main';
	}
	replayOnboarding() {
		this.stage = 'onboarding';
	}
}

export const app = new AppState();
