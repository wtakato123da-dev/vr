// Many models close the eyes in both "blink" and the smile expressions (happy / relaxed).
// Stacking them pushes the eyelids past fully closed and the eyes can vanish into the face,
// so keep the total amount of eye-closing at or below 1.
export function limitEyeClosing(w) {
  const smile = Math.max(w.happy || 0, w.relaxed || 0);
  const room = Math.max(0, 1 - smile);
  for (const k of ['blink', 'blinkLeft', 'blinkRight']) {
    if (w[k] != null) w[k] = Math.min(w[k], room);
  }
  // a fully closed blink on top of a sad / surprised face also distorts the eyes
  const closed = Math.max(w.blink || 0, smile);
  if (w.sad != null) w.sad = Math.min(w.sad, 1 - closed * 0.5);
  if (w.surprised != null) w.surprised = Math.min(w.surprised, 1 - closed);
  return w;
}

// Per-model fixes: some models open the mouth too far (it pokes out of the face), others
// can't close their eyes fully. adj = { mouthMax: 0..1, eyeMode: 'auto' | 'full' | 'strong' }
const MOUTH = ['aa', 'ih', 'ou', 'ee', 'oh'];
export function applyFaceAdjust(w, adj) {
  if (!adj) return limitEyeClosing(w);
  if (adj.eyeMode === 'full' || adj.eyeMode === 'strong') {
    // don't hold the blink back for smiles
    if (adj.eyeMode === 'strong' && w.blink > 0) {
      // stack the one-eye blinks too for models whose blink alone doesn't close the eyes
      w.blinkLeft = Math.max(w.blinkLeft || 0, w.blink * 0.85);
      w.blinkRight = Math.max(w.blinkRight || 0, w.blink * 0.85);
    }
  } else limitEyeClosing(w);
  const mm = adj.mouthMax == null ? 1 : adj.mouthMax;
  if (mm < 1) {
    for (const k of MOUTH) if (w[k] != null) w[k] = Math.min(w[k], mm);
  }
  return w;
}
