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


## CABANTING New Year MP4 smoothing (Termux + GitHub Actions)

The repository includes a GitHub Actions workflow at
`.github/workflows/smooth-cabanting-mp4.yml`. It converts the submitted source
MP4 to 60 fps using FFmpeg motion-compensated frame interpolation and preserves
the audio track. The rendered file is uploaded as a GitHub Actions artifact
named `CABANTING-Royal-Gold-SMOOTH-MP4`.

### Submit the source video from Termux

1. Make sure the repository is cloned at
   `$HOME/Hannah-Karaoke-Animation-Studio` and that Git authentication for
   `git push` is configured.
2. Make sure the source video is at
   `$HOME/storage/downloads/1000010346.mp4`.
3. In Termux, run:

```bash
pkg install git ffmpeg
bash ~/Hannah-Karaoke-Animation-Studio/termux-submit-cabanting.sh
```

If the video is stored elsewhere, pass its exact path:

```bash
bash ~/Hannah-Karaoke-Animation-Studio/termux-submit-cabanting.sh "/path/to/1000010346.mp4"
```

The script checks the video, copies it into the repository's `input/` folder,
commits it, and pushes it to the `main` branch. That push triggers the
workflow automatically. View the run at:

https://github.com/philipasuncion6-tech/Hannah-Karaoke-Animation-Studio/actions

### Important limitation

This workflow improves temporal smoothness only. It does not yet redesign the
CABANTING lettering, recolor it to metallic Royal Gold, or add new fireworks.
Those visual changes require a separate compositing/rendering stage and should
not be claimed as completed by this workflow.
