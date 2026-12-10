package io.github.wtakato123da.arrace;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/** 最初の画面。遊ぶゲームを選ぶ。 */
public class MenuActivity extends Activity {
    private TextView ghostBest;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        ScrollView scroll = new ScrollView(this);
        scroll.setBackgroundColor(Color.rgb(14, 15, 20));
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(dp(20), dp(56), dp(20), dp(32));
        scroll.addView(col);

        TextView title = text("ARゲーム集", 30, Color.WHITE, true);
        col.addView(title);
        TextView sub = text("遊びたいゲームを選んでください", 14, Color.rgb(160, 160, 175), false);
        sub.setPadding(0, dp(6), 0, dp(20));
        col.addView(sub);

        col.addView(card("🏁", "ARレース",
                "床や机の上にコースを置いて、CPU の車 2 台と 3 周で勝負！",
                Color.rgb(255, 204, 0), RaceActivity.class));
        LinearLayout ghost = card("👻", "おばけ屋敷シューター",
                "部屋に出てくるおばけを、スマホを銃にして撃退！ 3 ステージ＋ボス戦。",
                Color.rgb(190, 140, 255), GhostActivity.class);
        ghostBest = text("", 12, Color.rgb(190, 140, 255), true);
        ghostBest.setPadding(0, dp(6), 0, 0);
        ghost.addView(ghostBest);
        col.addView(ghost);

        TextView note = text("※ ARCore 対応の Android 端末が必要です。周りに物がない、明るく安全な場所で遊んでください。",
                12, Color.rgb(130, 130, 145), false);
        note.setPadding(0, dp(16), 0, 0);
        col.addView(note);

        setContentView(scroll);
    }

    @Override
    protected void onResume() {
        super.onResume();
        SharedPreferences p = getSharedPreferences("ghost", MODE_PRIVATE);
        int best = p.getInt("best", 0);
        ghostBest.setText(best > 0 ? "ハイスコア " + best : "");
    }

    private LinearLayout card(String icon, String name, String desc, int accent, Class<?> target) {
        LinearLayout c = new LinearLayout(this);
        c.setOrientation(LinearLayout.VERTICAL);
        c.setPadding(dp(18), dp(18), dp(18), dp(18));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.rgb(28, 30, 38));
        bg.setCornerRadius(dp(18));
        bg.setStroke(dp(2), accent);
        c.setBackground(bg);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = dp(14);
        c.setLayoutParams(lp);

        TextView head = text(icon + "  " + name, 22, accent, true);
        c.addView(head);
        TextView d = text(desc, 14, Color.rgb(220, 220, 228), false);
        d.setPadding(0, dp(8), 0, dp(12));
        d.setLineSpacing(0, 1.2f);
        c.addView(d);
        TextView play = text("あそぶ ▶", 16, Color.BLACK, true);
        play.setGravity(Gravity.CENTER);
        play.setPadding(0, dp(12), 0, dp(12));
        GradientDrawable pb = new GradientDrawable();
        pb.setColor(accent);
        pb.setCornerRadius(dp(12));
        play.setBackground(pb);
        c.addView(play);

        c.setOnClickListener(v -> startActivity(new Intent(this, target)));
        play.setOnClickListener(v -> startActivity(new Intent(this, target)));
        return c;
    }

    private TextView text(String s, int sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
