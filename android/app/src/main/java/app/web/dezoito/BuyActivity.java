package app.web.dezoito;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingResult;

/**
 * Before a Stripe purchase, Google Play's US program asks for three things: a check that this player and app may buy this way,
 * Google's own notice, and a token that goes with the report of the sale. This does those and hands the token back to the page
 * (?play=token) or the reason why not (?noplay=code). The page then goes on to Stripe, and payments/functions/play.js reports the sale.
 */
public class BuyActivity extends Activity {
    private BillingClient play;
    private boolean done;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        play = BillingClient.newBuilder(this).enableAlternativeBillingOnly().build();
        play.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult r) {
                if (ok(r)) play.isAlternativeBillingOnlyAvailableAsync(a -> { if (ok(a)) runOnUiThread(BuyActivity.this::notice); });
            }
            @Override public void onBillingServiceDisconnected() { back("noplay", "" + BillingResponseCode.SERVICE_DISCONNECTED); }
        });
    }

    private void notice() {
        if (done || isFinishing()) return;
        ok(play.showAlternativeBillingOnlyInformationDialog(this, r -> {
            if (ok(r)) play.createAlternativeBillingOnlyReportingDetailsAsync((t, d) -> {
                if (!ok(t)) return;
                if (d == null) back("noplay", "" + BillingResponseCode.ERROR); else back("play", d.getExternalTransactionToken());
            });
        }));
    }

    private boolean ok(BillingResult r) {
        if (r.getResponseCode() == BillingResponseCode.OK) return true;
        back("noplay", "" + r.getResponseCode());
        return false;
    }

    private synchronized void back(String key, String value) {
        if (done) return;
        done = true;
        Uri asked = getIntent().getData();
        String state = asked == null || !asked.isHierarchical() ? null : asked.getQueryParameter("state");
        Uri u = Uri.parse("https://dezoito.web.app/?app=android").buildUpon()
                .appendQueryParameter(key, value).appendQueryParameter("state", state == null ? "" : state).build();
        startActivity(new Intent(Intent.ACTION_VIEW, u, this, LauncherActivity.class));
        finish();
    }

    @Override protected void onDestroy() { play.endConnection(); super.onDestroy(); }
}
