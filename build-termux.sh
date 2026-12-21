#!/data/data/com.termux/files/usr/bin/bash
set -e
P="$HOME/Hannah-Karaoke-Animation-Studio"
G="$HOME/tools/gradle-8.9/gradle-8.9/bin/gradle"
export ANDROID_HOME="$HOME/android-sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"

cd "$P/android"
"$G" --no-daemon \
  -Pandroid.aapt2FromMavenOverride="$(command -v aapt2)" \
  assembleDebug

mkdir -p "$HOME/storage/shared/Download/HANNAH"
cp app/build/outputs/apk/debug/app-debug.apk \
 "$HOME/storage/shared/Download/HANNAH/Hannah-Karaoke-Animation-Studio.apk"

echo "APK BUILD COMPLETE"
ls -lh "$HOME/storage/shared/Download/HANNAH/"
