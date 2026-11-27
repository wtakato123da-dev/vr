package io.github.wtakato123da.distance;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Web 側から ARCore の計測画面を呼び出せるようにする
        registerPlugin(ArMeasurePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
