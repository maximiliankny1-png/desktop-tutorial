package com.chess67.app;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;

/**
 * v1.9.0 Chess 67 Plus on Android: Google Play Billing (required by Play for digital goods).
 * products(ids) -> localised prices; buy(productId, accountId) -> the purchase (the app sends its token to the
 * play-verify edge function, which checks it with the Google Play Developer API and acknowledges it);
 * restore() -> the active subscriptions on this Google account. The server is the source of truth, never this plugin.
 */
@CapacitorPlugin(name = "PlayBilling")
public class PlayBillingPlugin extends Plugin implements PurchasesUpdatedListener {
    private BillingClient client;
    private PluginCall pendingBuy;
    private final List<ProductDetails> details = new ArrayList<>();

    private void connected(Runnable then, PluginCall call) {
        if (client == null) {
            client = BillingClient.newBuilder(getContext())
                .setListener(this)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .build();
        }
        if (client.isReady()) {
            then.run();
            return;
        }
        client.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult r) {
                if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) then.run();
                else call.reject("billing_unavailable", String.valueOf(r.getResponseCode()));
            }

            @Override
            public void onBillingServiceDisconnected() {}
        });
    }

    @PluginMethod
    public void products(PluginCall call) {
        JSArray ids = call.getArray("ids");
        connected(() -> {
            List<QueryProductDetailsParams.Product> list = new ArrayList<>();
            try {
                for (Object id : ids.toList()) {
                    list.add(QueryProductDetailsParams.Product.newBuilder().setProductId(String.valueOf(id)).setProductType(BillingClient.ProductType.SUBS).build());
                }
            } catch (Exception e) {
                call.reject("bad_ids");
                return;
            }
            client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(list).build(), (r, res) -> {
                JSArray out = new JSArray();
                details.clear();
                if (res != null) {
                    for (ProductDetails d : res.getProductDetailsList()) {
                        details.add(d);
                        JSObject o = new JSObject();
                        o.put("id", d.getProductId());
                        List<ProductDetails.SubscriptionOfferDetails> offers = d.getSubscriptionOfferDetails();
                        if (offers != null && !offers.isEmpty()) {
                            List<ProductDetails.PricingPhase> ph = offers.get(0).getPricingPhases().getPricingPhaseList();
                            if (!ph.isEmpty()) o.put("price", ph.get(ph.size() - 1).getFormattedPrice());
                        }
                        out.put(o);
                    }
                }
                JSObject ret = new JSObject();
                ret.put("products", out);
                call.resolve(ret);
            });
        }, call);
    }

    @PluginMethod
    public void buy(PluginCall call) {
        String id = call.getString("productId");
        String account = call.getString("accountId", "");
        connected(() -> {
            ProductDetails d = null;
            for (ProductDetails x : details) if (x.getProductId().equals(id)) d = x;
            if (d == null || d.getSubscriptionOfferDetails() == null || d.getSubscriptionOfferDetails().isEmpty()) {
                call.reject("unknown_product");
                return;
            }
            List<BillingFlowParams.ProductDetailsParams> p = new ArrayList<>();
            p.add(BillingFlowParams.ProductDetailsParams.newBuilder()
                .setProductDetails(d)
                .setOfferToken(d.getSubscriptionOfferDetails().get(0).getOfferToken())
                .build());
            BillingFlowParams flow = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(p)
                .setObfuscatedAccountId(account) // the Chess 67 account id: play-verify checks it matches the caller
                .build();
            pendingBuy = call;
            call.setKeepAlive(true);
            getActivity().runOnUiThread(() -> {
                BillingResult r = client.launchBillingFlow(getActivity(), flow);
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK && pendingBuy != null) {
                    pendingBuy.reject("launch_failed", String.valueOf(r.getResponseCode()));
                    pendingBuy.setKeepAlive(false);
                    pendingBuy = null;
                }
            });
        }, call);
    }

    @Override
    public void onPurchasesUpdated(BillingResult r, List<Purchase> purchases) {
        PluginCall call = pendingBuy;
        pendingBuy = null;
        if (call == null) return;
        call.setKeepAlive(false);
        int code = r.getResponseCode();
        if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
            call.reject("canceled");
            return;
        }
        if (code != BillingClient.BillingResponseCode.OK || purchases == null || purchases.isEmpty()) {
            call.reject("failed", String.valueOf(code));
            return;
        }
        JSObject ret = new JSObject();
        ret.put("purchases", toJs(purchases));
        call.resolve(ret);
    }

    @PluginMethod
    public void restore(PluginCall call) {
        connected(() -> client.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(),
            (r, list) -> {
                JSObject ret = new JSObject();
                ret.put("purchases", toJs(list));
                call.resolve(ret);
            }), call);
    }

    private static JSArray toJs(List<Purchase> list) {
        JSArray out = new JSArray();
        if (list == null) return out;
        for (Purchase p : list) {
            if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
            JSObject o = new JSObject();
            o.put("token", p.getPurchaseToken());
            o.put("orderId", p.getOrderId());
            o.put("products", new JSArray(p.getProducts()));
            o.put("acknowledged", p.isAcknowledged());
            out.put(o);
        }
        return out;
    }
}
