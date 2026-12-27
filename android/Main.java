package id.aruna.redline;
import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.content.Intent;
import android.net.Uri;
public final class Main extends Activity {
 private WebView game;
 private ValueCallback<Uri[]> photo;
 public void onCreate(Bundle b){
  super.onCreate(b);
  WindowManager.LayoutParams w=getWindow().getAttributes();
  w.preferredRefreshRate=60f;
  getWindow().setAttributes(w);
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  game=new WebView(this);
  setContentView(game);
  WebSettings settings=game.getSettings();
  settings.setJavaScriptEnabled(true);
  settings.setAllowFileAccess(false);
  settings.setBlockNetworkLoads(true);
  settings.setDomStorageEnabled(true);
  game.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){return true;}
  });
  game.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){
    if(photo!=null)photo.onReceiveValue(null);
    photo=cb;
    try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"),7);}
    catch(android.content.ActivityNotFoundException e){photo.onReceiveValue(null);photo=null;}
    return true;
   }
  });
  game.loadUrl("file:///android_asset/index.html");
 }
 public void onWindowFocusChanged(boolean focus){
  super.onWindowFocusChanged(focus);
  if(focus)getWindow().getDecorView().setSystemUiVisibility(5894);
 }
 protected void onActivityResult(int req,int result,Intent data){
  super.onActivityResult(req,result,data);
  if(req==7&&photo!=null){
   Uri u=result==RESULT_OK&&data!=null?data.getData():null;
   photo.onReceiveValue(u!=null&&"content".equals(u.getScheme())?new Uri[]{u}:null);
   photo=null;
  }
 }
 protected void onPause(){game.evaluateJavascript("document.getElementById('pause')?.click()",null);game.onPause();super.onPause();}
 protected void onResume(){super.onResume();game.onResume();}
 protected void onDestroy(){game.destroy();super.onDestroy();}
}
