package ua.arena.game;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;

/** Гра лежить усередині програми. Дозволів, зокрема на інтернет, вона не просить. */
public class MainActivity extends Activity {
  private static final String BACK = "(() => { if (state === 'menu') return 'exit'; if (state === 'play') togglePause(); else if (state === 'pause') resume(); else if (state === 'shop') menu(); return 'stay'; })()";
  private WebView web;

  @Override protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    web = new WebView(this);
    web.setBackgroundColor(0xFF120A1E);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setUseWideViewPort(true);
    s.setTextZoom(100);
    setContentView(web);
    web.loadUrl("file:///android_asset/index.html");
  }

  /** Ховаємо смужки системи, щоб гра займала весь екран. */
  @SuppressWarnings("deprecation")
  @Override public void onWindowFocusChanged(boolean focused) {
    super.onWindowFocusChanged(focused);
    if (focused) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  /** «Назад»: у бою пауза, у крамниці меню, у меню вихід. */
  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() { web.evaluateJavascript(BACK, r -> { if (r == null || !r.contains("stay")) finish(); }); }

  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
