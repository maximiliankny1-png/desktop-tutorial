package com.chess67.app;

import android.app.Activity;
import android.view.View;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Status/navigation bar helpers for the edge-to-edge WebView:
 * set() switches the bar icon colour to match the app theme,
 * insets() reports the real status bar (incl. camera cutout) and gesture bar heights in CSS px,
 * because the Android WebView doesn't expose them through env(safe-area-inset-*).
 */
@CapacitorPlugin(name = "ThemeBars")
public class ThemeBarsPlugin extends Plugin {
    static void apply(Activity a, boolean light) {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(a.getWindow(), a.getWindow().getDecorView());
        c.setAppearanceLightStatusBars(light);
        c.setAppearanceLightNavigationBars(light);
    }

    @PluginMethod
    public void set(PluginCall call) {
        boolean light = Boolean.TRUE.equals(call.getBoolean("light", true));
        getActivity().runOnUiThread(() -> apply(getActivity(), light));
        call.resolve();
    }

    @PluginMethod
    public void insets(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            View decor = getActivity().getWindow().getDecorView();
            WindowInsetsCompat w = ViewCompat.getRootWindowInsets(decor);
            JSObject r = new JSObject();
            if (w != null) {
                Insets i = w.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
                float d = decor.getResources().getDisplayMetrics().density;
                r.put("top", Math.round(i.top / d));
                r.put("bottom", Math.round(i.bottom / d));
            } else {
                r.put("top", 0);
                r.put("bottom", 0);
            }
            call.resolve(r);
        });
    }
}
