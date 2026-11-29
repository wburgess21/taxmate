#!/bin/bash
# Renders "The Accountantless": the score, then 16:9, 9:16 and 1:1.
cd "$(dirname "$0")" && . ./env.sh
export FILM=accountantless
node render.mjs audio
node render.mjs video 1920 1080 out/Videos/TaxMate-accountantless-16x9.mp4
node render.mjs video 1080 1920 out/Videos/TaxMate-accountantless-9x16.mp4
node render.mjs video 1080 1080 out/Videos/TaxMate-accountantless-1x1.mp4
