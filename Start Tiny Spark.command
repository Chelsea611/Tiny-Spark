#!/bin/zsh
cd -- "$(dirname -- "$0")" || exit 1
if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is required for the local server. See README.md."
  echo "You can also open index.html directly for a quick preview."
  read -r "reply?Press Return to close."
  exit 1
fi
python3 serve.py
