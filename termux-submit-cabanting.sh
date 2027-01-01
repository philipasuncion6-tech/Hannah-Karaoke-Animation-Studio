#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

REPO_DIR="${REPO_DIR:-$HOME/Hannah-Karaoke-Animation-Studio}"
SOURCE="${1:-$HOME/storage/downloads/1000010346.mp4}"
DEST="$REPO_DIR/input/1000010346.mp4"

if ! command -v git >/dev/null 2>&1; then
  echo "ERROR: git is not installed in Termux."
  exit 1
fi
if ! command -v ffprobe >/dev/null 2>&1; then
  echo "ERROR: ffmpeg/ffprobe is not installed in Termux."
  exit 1
fi
if [ ! -d "$REPO_DIR/.git" ]; then
  echo "ERROR: repository not found at $REPO_DIR"
  echo "Clone the repository into that location first."
  exit 1
fi
if [ ! -f "$SOURCE" ]; then
  echo "ERROR: source MP4 not found: $SOURCE"
  exit 1
fi

echo "Checking source video..."
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_type,codec_name,width,height,r_frame_rate -of default=noprint_wrappers=1 "$SOURCE"

mkdir -p "$REPO_DIR/input"
cp -f "$SOURCE" "$DEST"
cd "$REPO_DIR"

git add input/1000010346.mp4
if git diff --cached --quiet; then
  echo "No new video changes to push."
  exit 0
fi

git commit -m "Add CABANTING New Year source MP4"
git push origin main

echo "UPLOAD COMPLETE. GitHub Actions should start the Smooth CABANTING MP4 workflow."
echo "Watch: https://github.com/philipasuncion6-tech/Hannah-Karaoke-Animation-Studio/actions"
