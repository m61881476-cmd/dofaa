import { load, save } from './store.ts';

export type Stage = 'splash' | 'onboarding' | 'gate' | 'main';
export type Tab = 'chat' | 'study' | 'lectures' | 'rank';

/* حالة التطبيق كلها في مكان واحد */
class AppState {
	stage = $state<Stage>('splash');
	tab = $state<Tab>('chat');
	name = $state<string>(load('name', ''));
	onboarded = $state<boolean>(load('onboarded', false));
	/** الشخصيات فوق: سَنَد بيتكلم أو وَنَس */
	speaker = $state<'sanad' | 'wanas'>('sanad');
	status = $state<string>('');
	mood = $state<'idle' | 'happy' | 'think'>('idle');

	afterSplash() {
		this.stage = !this.onboarded ? 'onboarding' : !this.name ? 'gate' : 'main';
	}
	finishOnboarding() {
		this.onboarded = true;
		save('onboarded', true);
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
