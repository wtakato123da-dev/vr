package io.github.wtakato123da.distance;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.ar.core.ArCoreApk;

/** Web 側（index.html）から呼ぶ ARCore 計測プラグイン。 */
@CapacitorPlugin(name = "ArMeasure")
public class ArMeasurePlugin extends Plugin {

    /** この端末で ARCore が使えるか。status が UNKNOWN_CHECKING のときは少し待って再確認する。 */
    @PluginMethod
    public void isAvailable(PluginCall call) {
        ArCoreApk.Availability a = ArCoreApk.getInstance().checkAvailability(getContext());
        JSObject r = new JSObject();
        r.put("status", a.name());
        r.put("supported", a.isSupported());
        r.put("transient", a.isTransient());
        r.put("installed", a == ArCoreApk.Availability.SUPPORTED_INSTALLED);
        call.resolve(r);
    }

    /** AR 計測画面を開く。 */
    @PluginMethod
    public void start(PluginCall call) {
        Intent i = new Intent(getContext(), ArMeasureActivity.class);
        getActivity().startActivity(i);
        call.resolve();
    }
}
