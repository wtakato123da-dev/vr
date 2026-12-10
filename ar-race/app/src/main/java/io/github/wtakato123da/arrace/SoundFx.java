package io.github.wtakato123da.arrace;

import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import java.util.Random;

/** 効果音。音声ファイルは使わず、起動時にプログラムで波形を作る。 */
final class SoundFx {
    private static final int RATE = 22050;

    private final AudioTrack[] shot = new AudioTrack[3];
    private int shotIdx;
    private final AudioTrack hit, kill, hurt, reload, empty, boss, clear, bad;

    SoundFx() {
        Random rnd = new Random(1);
        for (int i = 0; i < shot.length; i++) shot[i] = track(shotWave(rnd));
        hit = track(tone(0.06f, 1400f, 900f, 0.5f, false));
        kill = track(tone(0.45f, 900f, 180f, 0.55f, true));
        hurt = track(tone(0.35f, 140f, 70f, 0.8f, false));
        reload = track(clicks(new float[] {0f, 0.12f}));
        empty = track(clicks(new float[] {0f}));
        boss = track(tone(1.2f, 120f, 50f, 0.8f, true));
        clear = track(arpeggio());
        bad = track(tone(0.4f, 400f, 300f, 0.6f, false));
    }

    void shot() {
        play(shot[shotIdx]);
        shotIdx = (shotIdx + 1) % shot.length;
    }

    void hit() { play(hit); }
    void kill() { play(kill); }
    void hurt() { play(hurt); }
    void reload() { play(reload); }
    void empty() { play(empty); }
    void boss() { play(boss); }
    void clear() { play(clear); }
    void bad() { play(bad); }

    void release() {
        for (AudioTrack t : shot) t.release();
        for (AudioTrack t : new AudioTrack[] {hit, kill, hurt, reload, empty, boss, clear, bad}) t.release();
    }

    private static void play(AudioTrack t) {
        try {
            if (t.getPlayState() == AudioTrack.PLAYSTATE_PLAYING) t.stop();
            t.reloadStaticData();
            t.play();
        } catch (IllegalStateException ignored) {
            // 音が鳴らなくてもゲームは続ける
        }
    }

    private static AudioTrack track(short[] data) {
        AudioTrack t = new AudioTrack.Builder()
                .setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_GAME)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build())
                .setAudioFormat(new AudioFormat.Builder()
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setSampleRate(RATE)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                        .build())
                .setBufferSizeInBytes(data.length * 2)
                .setTransferMode(AudioTrack.MODE_STATIC)
                .build();
        t.write(data, 0, data.length);
        return t;
    }

    /** 銃声：ノイズ＋低いドンという音。 */
    private static short[] shotWave(Random rnd) {
        int n = (int) (RATE * 0.22f);
        short[] s = new short[n];
        double ph = 0;
        for (int i = 0; i < n; i++) {
            float t = i / (float) RATE;
            float env = (float) Math.exp(-t * 28);
            float noise = (rnd.nextFloat() * 2 - 1) * env;
            ph += 2 * Math.PI * (110 - 200 * t) / RATE;
            float thump = (float) Math.sin(ph) * (float) Math.exp(-t * 18);
            s[i] = clip((noise * 0.6f + thump * 0.6f) * 0.9f);
        }
        return s;
    }

    /** 周波数を f0 → f1 に変えながら鳴らす音。wobble で震える音（おばけの声）になる。 */
    private static short[] tone(float dur, float f0, float f1, float vol, boolean wobble) {
        int n = (int) (RATE * dur);
        short[] s = new short[n];
        double ph = 0;
        for (int i = 0; i < n; i++) {
            float t = i / (float) RATE, p = t / dur;
            float f = f0 + (f1 - f0) * p;
            if (wobble) f *= 1 + 0.06f * (float) Math.sin(2 * Math.PI * 9 * t);
            ph += 2 * Math.PI * f / RATE;
            float env = Math.min(1f, t * 80) * (1 - p);
            float v = (float) Math.sin(ph) + 0.3f * (float) Math.sin(ph * 2);
            s[i] = clip(v * env * vol * 0.7f);
        }
        return s;
    }

    private static short[] clicks(float[] at) {
        int n = (int) (RATE * 0.25f);
        short[] s = new short[n];
        for (float a : at) {
            int start = (int) (a * RATE);
            for (int i = 0; i < 300 && start + i < n; i++) {
                float env = 1 - i / 300f;
                s[start + i] = clip((i % 8 < 4 ? 0.6f : -0.6f) * env);
            }
        }
        return s;
    }

    private static short[] arpeggio() {
        float[] notes = {523.25f, 659.25f, 783.99f, 1046.5f};
        int per = (int) (RATE * 0.11f);
        short[] s = new short[per * notes.length + RATE / 4];
        for (int k = 0; k < notes.length; k++) {
            double ph = 0;
            int len = k == notes.length - 1 ? per + RATE / 4 : per;
            for (int i = 0; i < len; i++) {
                ph += 2 * Math.PI * notes[k] / RATE;
                float env = 1 - i / (float) len;
                s[k * per + i] = clip((float) Math.sin(ph) * env * 0.5f);
            }
        }
        return s;
    }

    private static short clip(float v) {
        if (v > 1) v = 1;
        if (v < -1) v = -1;
        return (short) (v * 32000);
    }
}
