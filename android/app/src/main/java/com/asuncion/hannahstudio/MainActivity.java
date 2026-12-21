package com.asuncion.hannahstudio;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.content.Intent;
import android.net.Uri;
import android.provider.MediaStore;
import android.database.Cursor;
import android.content.ContentValues;
import android.os.Build;
import android.os.Environment;
import android.widget.Toast;
import java.io.*;

public class MainActivity extends Activity {
    private WebView web;
    private static final int PICK_FILE = 41;
    private ValueCallback<Uri[]> uploadCallback;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(true);
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
                uploadCallback = cb;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"audio/*", "image/*", "text/*", "application/octet-stream"});
                try { startActivityForResult(i, PICK_FILE); }
                catch (Exception e) { uploadCallback.onReceiveValue(null); uploadCallback = null; return false; }
                return true;
            }
        });
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public void saveVideo(String dataUrl) {
                try {
                    String b64 = dataUrl.substring(dataUrl.indexOf(",") + 1);
                    byte[] bytes = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
                    String fileName = "Hannah-Karaoke-Animation.webm";
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        ContentValues values = new ContentValues();
                        values.put(MediaStore.Video.Media.DISPLAY_NAME, fileName);
                        values.put(MediaStore.Video.Media.MIME_TYPE, "video/webm");
                        values.put(MediaStore.Video.Media.RELATIVE_PATH,
                            Environment.DIRECTORY_MOVIES + "/HANNAH");
                        values.put(MediaStore.Video.Media.IS_PENDING, 1);

                        Uri savedUri = getContentResolver().insert(
                            MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values);
                        if (savedUri == null) throw new IOException("Could not create video file");

                        try (OutputStream out = getContentResolver().openOutputStream(savedUri)) {
                            if (out == null) throw new IOException("Could not open video file");
                            out.write(bytes);
                        }

                        ContentValues done = new ContentValues();
                        done.put(MediaStore.Video.Media.IS_PENDING, 0);
                        getContentResolver().update(savedUri, done, null, null);
                    } else {
                        File dir = getExternalFilesDir(Environment.DIRECTORY_MOVIES);
                        if (dir == null) throw new IOException("Storage unavailable");
                        File out = new File(dir, fileName);
                        try (FileOutputStream fos = new FileOutputStream(out)) {
                            fos.write(bytes);
                        }
                    }

                    runOnUiThread(() -> Toast.makeText(MainActivity.this,
                        "Saved to Movies/HANNAH/" + fileName, Toast.LENGTH_LONG).show());
                } catch (Exception e) {
                    runOnUiThread(() -> Toast.makeText(MainActivity.this, "Export failed: " + e.getMessage(), Toast.LENGTH_LONG).show());
                }
            }
        }, "AndroidBridge");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == PICK_FILE && uploadCallback != null) {
            Uri uri = null;
            if (resultCode == RESULT_OK && data != null) {
                uri = data.getData();
                if (uri == null && data.getClipData() != null && data.getClipData().getItemCount() > 0) uri = data.getClipData().getItemAt(0).getUri();
            }
            Uri[] results = uri != null ? new Uri[]{uri} : null;
            uploadCallback.onReceiveValue(results);
            uploadCallback = null;
        }
    }
}
