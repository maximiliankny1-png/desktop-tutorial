package com.chess67.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ThemeBarsPlugin.class);
        registerPlugin(PlayBillingPlugin.class);
        registerPlugin(SecureStorePlugin.class);
        registerPlugin(AppUpdatePlugin.class);
        super.onCreate(savedInstanceState);
        ThemeBarsPlugin.apply(this, true); // light theme is the default: dark status/nav bar icons
    }
}
