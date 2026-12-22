// ほしいろリコールのお店で買ったパワーアップ（埋めこみで遊ぶときだけ。ふだんは全部 1）
// atk: 与えるダメージの倍率 / def: 受けるダメージの倍率 / sight: 潜入で見張りの視界の倍率
export const BOOST = { atk: 1, def: 1, sight: 1 };
export function setBoost(o) {
  Object.assign(BOOST, { atk: 1, def: 1, sight: 1 }, o || {});
}
// プレイヤー側が受ける（mine=true）／与えるダメージ
export const bdmg = (d, mine) => Math.max(1, Math.round(d * (mine ? BOOST.def : BOOST.atk)));
