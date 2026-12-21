# Hannah Karaoke Animation Studio

A separate starter Android WebView project for the Hannah version. It does not modify the Galaxy/TOYANG project.

## Included
- Photo picker (draws the original photo without editing facial features)
- Music picker and playback
- Message text with no opaque panel behind it
- Falling sparkles, naturally drifting butterflies, and falling snow
- 15-second video capture from the animated canvas

## Important export note
This starter captures **WebM**, not MP4. Android WebView MediaRecorder support varies. To convert a saved WebM to MP4 in Termux (after copying it to Downloads):

```bash
ffmpeg -i "$HOME/storage/downloads/Hannah-Animation.webm" -c:v libx264 -pix_fmt yuv420p -r 30 -c:a aac "$HOME/storage/downloads/Hannah-Animation.mp4"
```

Canvas video capture currently records the visual animation only; music playback is not muxed into the recording yet.

## Build in Termux
Use the Gradle version and Android SDK setup already configured on your phone. From this folder:

```bash
gradle assembleDebug
```

If your Termux setup requires the local AAPT2 override:

```bash
gradle assembleDebug -Pandroid.aapt2FromMavenOverride=$(command -v aapt2)
```

APK output:
`app/build/outputs/apk/debug/app-debug.apk`

This is a clean starter implementation. Verify build and device behavior before replacing or uninstalling any existing Hannah app.
