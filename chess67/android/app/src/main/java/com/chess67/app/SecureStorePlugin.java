package com.chess67.app;

import android.content.SharedPreferences;
import androidx.security.crypto.EncryptedSharedPreferences;
import androidx.security.crypto.MasterKey;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * v1.9.0: small secrets (the Lichess token) in Android's encrypted storage (EncryptedSharedPreferences, key in the
 * Android Keystore). Only on this device, never on our server, not in backups of the WebView's localStorage.
 */
@CapacitorPlugin(name = "SecureStore")
public class SecureStorePlugin extends Plugin {
    private SharedPreferences prefs;

    private SharedPreferences prefs() throws Exception {
        if (prefs == null) {
            MasterKey key = new MasterKey.Builder(getContext()).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build();
            prefs = EncryptedSharedPreferences.create(getContext(), "c67_secure", key,
                EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM);
        }
        return prefs;
    }

    @PluginMethod
    public void get(PluginCall call) {
        try {
            JSObject r = new JSObject();
            r.put("value", prefs().getString(call.getString("key", ""), null));
            call.resolve(r);
        } catch (Exception e) {
            call.reject("secure_store", e);
        }
    }

    @PluginMethod
    public void set(PluginCall call) {
        try {
            prefs().edit().putString(call.getString("key", ""), call.getString("value", "")).apply();
            call.resolve();
        } catch (Exception e) {
            call.reject("secure_store", e);
        }
    }

    @PluginMethod
    public void remove(PluginCall call) {
        try {
            prefs().edit().remove(call.getString("key", "")).apply();
            call.resolve();
        } catch (Exception e) {
            call.reject("secure_store", e);
        }
    }
}
