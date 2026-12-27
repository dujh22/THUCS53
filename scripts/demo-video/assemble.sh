#!/bin/bash
# Assemble: captured frames → body (CFR 30) → crossfade with title/outro cards → final MP4.
# Usage: ./assemble.sh [MANIFEST] [--reuse]   (--reuse skips re-encoding body/title/outro if present)
#   work/frames/frames.txt  ← written by record.js
#   output/cards/*.png      ← written by cards.js
#   output/THUCS53-网站功能演示.mp4 ← final video
# All inputs are normalised to limited-range BT.709 yuv420p for broad player compatibility;
# the JPEG screencast frames are full-range BT.601 and would otherwise tag the output as yuvj420p.
set -euo pipefail
cd "$(dirname "$0")"

FRAMES=${1:-work/frames/frames.txt}
REUSE=${2:-}
OUT=output/THUCS53-网站功能演示.mp4
TITLE_DUR=4.0   # seconds the title card holds before the crossfade
OUTRO_DUR=5.5
XF=0.8          # crossfade length
FPS=30
ENC="-c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv"
# JPEG screencast (full-range BT.601) → BT.709 limited
NORM_JPG="scale=in_range=pc:in_color_matrix=bt470bg:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1"
# PNG stills converted by ffmpeg (limited-range BT.601) → BT.709 limited
NORM_PNG="scale=in_range=tv:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1"

mkdir -p work output

if [ "$REUSE" != "--reuse" ]; then
  echo "▸ encoding body from frames…"
  ffmpeg -y -loglevel error -fflags +genpts -f concat -safe 0 -i "$FRAMES" \
    -vf "fps=$FPS,${NORM_JPG}" $ENC work/body.mp4

  echo "▸ encoding title / outro cards…"
  ffmpeg -y -loglevel error -loop 1 -t $TITLE_DUR -i output/cards/title.png \
    -vf "fps=$FPS,${NORM_PNG},fade=t=in:st=0:d=0.9" $ENC work/title.mp4
  ffmpeg -y -loglevel error -loop 1 -t $OUTRO_DUR -i output/cards/outro.png \
    -vf "fps=$FPS,${NORM_PNG},fade=t=out:st=4.3:d=1.2" $ENC work/outro.mp4
else
  echo "▸ reusing existing body / title / outro"
fi

BODY_DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 work/body.mp4)
read -r OFF1 OFF2 <<<"$(python3 -c "print($TITLE_DUR-$XF, $TITLE_DUR+$BODY_DUR-2*$XF)")"
echo "▸ body ${BODY_DUR}s · crossfades at ${OFF1}s and ${OFF2}s"

echo "▸ final render…"
ffmpeg -y -loglevel error -i work/title.mp4 -i work/body.mp4 -i work/outro.mp4 -filter_complex \
  "[0:v]${NORM_PNG}[t];[1:v]${NORM_JPG}[b];[2:v]${NORM_PNG}[o];[t][b]xfade=transition=fade:duration=$XF:offset=$OFF1[x1];[x1][o]xfade=transition=fade:duration=$XF:offset=$OFF2,format=yuv420p[v]" \
  -map "[v]" $ENC -movflags +faststart "$OUT"

ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate,pix_fmt,color_range,color_space -of default=nw=1 "$OUT"
ls -lh "$OUT" | awk '{print "▸ "$5"  "$9}'
