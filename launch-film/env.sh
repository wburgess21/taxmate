# Source before rendering: `. ./env.sh`
export PLAYWRIGHT=$(ls -d ~/.npm/_npx/e41f203b7505f1fb/node_modules/playwright)
export FFMPEG=$(venv/bin/python -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())")
export CHROME=$(find ~/Library/Caches/ms-playwright/chromium-1234 -path "*MacOS/*" -type f -perm +111 | head -1)
