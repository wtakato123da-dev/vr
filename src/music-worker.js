import { renderSong } from './citypop.js';
onmessage = e => { const r = renderSong(e.data); postMessage({ i: e.data, ...r }, [r.L.buffer, r.R.buffer]); };
