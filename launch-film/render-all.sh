#!/bin/bash
# Re-renders every film's picture against its existing score (run `node render.mjs audio` first if a score changed).
# Three renders at a time; each uses five browser pages.
cd "$(dirname "$0")" && . ./env.sh
job() { local film=$1 spot=$2 w=$3 h=$4 out=$5; FILM=$film SPOT=$spot node render.mjs video $w $h "$out" > "out/.log-$(basename "$out" .mp4)" 2>&1 && echo "done $out" || echo "FAILED $out"; }
export -f job
{
echo "launch '' 1920 1080 out/Videos/TaxMate-launch-16x9.mp4"
echo "launch '' 1080 1080 out/Videos/TaxMate-launch-1x1.mp4"
echo "accountantless '' 1920 1080 out/Videos/TaxMate-accountantless-16x9.mp4"
echo "accountantless '' 1080 1920 out/Videos/TaxMate-accountantless-9x16.mp4"
echo "accountantless '' 1080 1080 out/Videos/TaxMate-accountantless-1x1.mp4"
echo "social '' 1080 1920 out/Videos/TaxMate-social-9x16.mp4"
echo "social '' 1080 1080 out/Videos/TaxMate-social-1x1.mp4"
echo "bumper '' 1080 1920 out/Videos/TaxMate-15s-9x16.mp4"
echo "bumper '' 1080 1080 out/Videos/TaxMate-15s-1x1.mp4"
echo "bumper '' 1920 1080 out/Videos/TaxMate-15s-16x9.mp4"
for s in trailer sequel survived; do
  echo "spot $s 1080 1920 out/Videos/TaxMate-spot-$s-9x16.mp4"
  echo "spot $s 1080 1080 out/Videos/TaxMate-spot-$s-1x1.mp4"
done
} | xargs -P 3 -L 1 bash -c 'job "$@"' _
