/** Older saves may contain opponent-derived totals in rendered prose. Keep facts intact. */
export function publicText(text:string){return text.replace(/D20 (\d+) \+ 보정 -?\d+ \/ 난도 -?\d+ · ([^\n]+)/g,'D20 $1 · $2 · 상대 판단은 비공개')}
