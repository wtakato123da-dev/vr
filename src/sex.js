// 主人公の性別: 「男性」のときは、呼ばれ方とナギの一人称を画面の上で言いかえる
const MINE = ["(「六十年前、わたしは迷った」…。あの人は、たしかにそう言った)", "(たぶん、わたしより 強い…!)", "…………! 注文したの……わたしだ。", "…………あれ。…わたしだ。…ちいさい、わたしだ。", "…………その、言いかた。…わたし、しってる。", "……おぼえてる。わたし、ぜったい、おぼえてる。", "……わたし?", "……わたしと?", "…え。なんで、わたしだって分かるの。", "…おばあちゃん、運び屋だったんだ。わたしと、おなじ。", "…じゃあ、わたし、帰るね。…つづきを、話したい 人が、いるんだ。", "…わたしが、ほんものだよ。", "…わたしが届けた「証拠」のせいで、ここへ来たんだ。", "…わたしじゃ、ない。わたし、砂漠にいたのに。", "…わたしね。空の上で、「さよなら」は、言えたんだ。", "…わたしの、忘れもの?", "…わたしは、あなたの隊に、水を届けられなかった。生まれてもいなかった。だから──", "…夕飯、わたしのぶんも残しといて。先に食べちゃ、だめだからね!", "…女神さま。わたし、たおしに来たんじゃないよ。", "あの夜ね。…わたし、うそ、ついたの。", "うん。…待っててくれたんだね。わたしの、長ぐつも。", "えっ。わ、わたしは、ただの出ま──", "おばあちゃん。…わたし、ちゃんと選んだよ。", "きょうは、わたしが 話すね。……三十八回目。", "じゃあ今日は、わたしが飛ばす。ハルカは、手だけ見てて。", "そっか。じゃあ、わたしも聞かない。…ルカ。", "そっちこそ。宝珠のとき、わたしを撃てたでしょ。", "でも、わたしの水をかけたら、もっと凍っちゃう。", "ふふ。…じゃあ、わたしは「アオナミ」。よろしく、知らない人たち!", "まって。…ちがう。ちがうよ! わたし…!", "わたし、いちばん前の席で、待ってるから!", "わたし、ここにいるよ!?", "わたし、まだ生まれてもいないよ。…どうして、名前を知ってるの。", "わたし、出前のとちゅうで、つまみ食いしたことないよ。", "わたし、待ってるよ。", "わたし、見てたよ。", "わたしが代わりに走る。煙玉を三つ、借りていくね。", "わたしのだ。小さいころ、海でなくした、かたっぽ。…名前、オバタさんの字だ。", "オバタさん。…わたしの家は、食堂だよ。これからも、ずっと。", "トンネルの、向こう? わたし、街から出たことないよ。", "ナツメ、みんなを岩のかげに。…あの人とは、わたしが話す。", "描ける。…わたし、ここ、しってる。…しってるよ!", "曲がれないのに、ちゃんと着いた。…なんだか、わたしの人生みたい。", "海を、迎えよう。この町が守ってくれた街で、わたしは大きくなったんだ。", "笑ったことだって、忘れないよ。オバタさんが、鍋のふたで転んだ日のこと。わたし、いまも笑えるもん。", "街には、みんながいる。力ずくなら、わたしも引かない!"];
const CALL = [[/お(?:ねえ|姉)ちゃん/g, 'おにいちゃん'], [/嬢ちゃん/g, '兄ちゃん']];
export function sexInit(save, store, button) {
  const fix = s => { if (save.sex !== 'm') return s; for (const [a, b] of CALL) s = s.replace(a, b); for (const l of MINE) if (s.includes(l)) s = s.replace(l, l.replaceAll('わたし', 'ぼく')); return s; };
  const walk = n => { if (n.nodeType === 3) { const t = fix(n.data); if (t !== n.data) n.data = t; } else n.childNodes.forEach(walk); };
  new MutationObserver(list => { for (const m of list) { if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk); } }).observe(document.body, { subtree: true, childList: true, characterData: true });
  const show = () => button.textContent = `主人公の性別: ${save.sex === 'm' ? '男性' : '女性'}`, set = v => { save.sex = v; show(); store(); };
  button.onclick = () => set(save.sex === 'm' ? 'f' : 'm'); show();
  if (save.sex) return;
  const box = document.createElement('div'); box.id = 'sexbox'; box.style.cssText = 'position:fixed;inset:0;z-index:999;background:#0b1a2bee;color:#fff;display:flex;flex-direction:column;gap:16px;align-items:center;justify-content:center;font-size:20px';
  box.append('主人公の性別を選んでください');
  for (const [v, t] of [['f', '女性'], ['m', '男性']]) { const b = document.createElement('button'); b.className = 'b'; b.textContent = t; b.style.cssText = 'font-size:20px;min-width:180px;margin:0'; b.onclick = () => { set(v); box.remove(); }; box.append(b); }
  box.append('あとから「設定」で変えられます'); document.body.append(box);
}
