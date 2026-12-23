/* الكروت اللي الطالب قفلها: بتتحفظ بمعناها مش برقمها، فمترجعش تاني حتى لو حالتها اتغيرت.
   «خلّصت الإنتاج» كارت واحد مهما كانت المادة اللي بعدها جاهزة ولا لسه، ومهما جه من فوق ولا من جوه المحادثة. */
import { load, save } from './store.ts';

/** after-prod-law-1 و done-prod ← exam-prod، و now-law-0 و now-law-1 ← now-law */
export function meaning(id: string): string {
	const p = id.split('-');
	if (p[0] === 'after' || p[0] === 'done') return `exam-${p[1]}`;
	if (p[0] === 'now') return `now-${p[1]}`;
	return id;
}
/** قايمة المقفول، ومعاها اللي اتقفل بالطريقة القديمة (كانت بتفتكر كارت واحد بس) */
export function closed(): string[] {
	const old = load<string>('focusHide', ''), l = load<string[]>('closed', []);
	return old && !l.includes(meaning(old)) ? [...l, meaning(old)] : l;
}
export const isClosed = (id: string, l = closed()) => l.includes(meaning(id));
export function close(id: string): string[] {
	const l = [...new Set([...closed(), meaning(id)])].slice(-200);
	save('closed', l);
	return l;
}
