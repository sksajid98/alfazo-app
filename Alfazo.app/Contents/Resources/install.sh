#!/bin/bash
# Alfazo installer. Safe to run again: every step that is already done is skipped.
# Without any "Apple could not verify" message, in Terminal:
#   curl -fsSL https://github.com/sksajid98/alfazo-app/releases/download/installer-1/install.sh | bash
main() {
# Started through "curl ... | bash": questions (the password) must come from the keyboard, not from the download.
[ -t 0 ] || { { : </dev/tty; } 2>/dev/null && exec </dev/tty; }
REPO="${ALFAZO_REPO:-sksajid98/alfazo-app}"
OWNER="${REPO%%/*}"
BRANCH="${ALFAZO_BRANCH:-release}"
DIR="${ALFAZO_DIR:-$HOME/Alfazo}"
SIGNER='alfazo@localhost namespaces="git" ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIE+awEvVW5Yed6ug3HoqSGriVNyrcnR0wFLd7/ygpv44'
RES="$HOME/Library/Caches/Alfazo"; mkdir -p "$RES"; printf '%s\n' "$SIGNER" > "$RES/allowed_signers"      # whose signature counts; nothing secret
say()  { printf "\n\033[1m%s\033[0m\n" "$*"; }
stop() { printf "\n\033[31m%s\033[0m\n\nTo go on later, open Alfazo again.\n" "$*"; exit 1; }

clear
say "Installing Alfazo"
echo "This takes 30 to 60 minutes, mostly downloads. Keep this window open and the Mac plugged in."

[ "$(uname -m)" = arm64 ] || stop "Alfazo needs a Mac with an Apple chip (M1 or newer)."
[ "$(sw_vers -productVersion | cut -d. -f1)" -ge 14 ] || stop "Alfazo needs macOS 14 or newer. Update macOS first (System Settings > General > Software Update)."
if [ ! -f "$DIR/.venv/ready" ]; then
  FREE=$(df -g "$HOME" | awk 'NR==2{print $4}')
  [ "$FREE" -ge 30 ] || stop "Alfazo needs 30 GB of free space to install. This Mac has $FREE GB."
fi

say "1 of 4  Homebrew (gets the tools Alfazo needs)"
export PATH="/opt/homebrew/bin:$PATH"
if ! command -v brew >/dev/null; then
  echo "Homebrew asks for the password of this Mac. Nothing appears while you type it. That is normal."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)" || stop "Homebrew did not install. You need an administrator account on this Mac."
fi
command -v git >/dev/null || brew install git || stop "The tools could not be downloaded. Check the internet connection."

say "2 of 4  Download Alfazo"
export GIT_TERMINAL_PROMPT=0
if [ ! -d "$DIR/.git" ]; then
  [ -e "$DIR" ] && [ -f "$DIR/server.py" ] && stop "The folder $DIR is an old copy without a link to GitHub. Rename it to Alfazo-old, then run this again. Your projects stay in Alfazo-old/out."
  [ -e "$DIR" ] && [ -n "$(ls -A "$DIR" 2>/dev/null)" ] && stop "The folder $DIR already exists but is not Alfazo. Rename it, then open Alfazo again."
  git -c credential.helper= clone --quiet --branch "$BRANCH" --single-branch "https://github.com/$REPO.git" "$DIR" || stop "The download stopped. Check the internet connection."
  # Only a version signed on the owner's Mac may be installed.
  if ! git -C "$DIR" -c gpg.format=ssh -c gpg.ssh.allowedSignersFile="$RES/allowed_signers" verify-commit HEAD 2>/dev/null; then
    rm -rf "$DIR"
    stop "This version is not signed by $OWNER, so it was not installed. Tell $OWNER."
  fi
fi
cd "$DIR" || exit 1

say "3 of 4  Tools and speech models (the long part)"
if [ ! -f .venv/ready ]; then
  caffeinate -i bash scripts/setup.sh || stop "The installation stopped. Check the internet connection."
fi
.venv/bin/python run.py selfcheck || stop "Alfazo was installed but did not pass its check. Send a picture of this window to $OWNER."

say "4 of 4  Premiere Pro and After Effects panel"
if ls -d /Applications/Adobe\ Premiere\ Pro* /Applications/Adobe\ After\ Effects* >/dev/null 2>&1; then
  .venv/bin/python run.py panel || echo "The panel was not installed. You can do it later in Alfazo, on the Updates page."
else
  echo "Premiere Pro and After Effects are not on this Mac. If you add them later, install the panel in Alfazo, on the Updates page."
fi

# The app for the Applications folder is made here, on this Mac, so macOS does not stop it.
APPS="${ALFAZO_APPS:-/Applications}"; [ -w "$APPS" ] || { APPS="$HOME/Applications"; mkdir -p "$APPS"; }
if [ -d "$DIR/Alfazo.app" ]; then
  rm -rf "$APPS/Alfazo.app.new"; ditto --noqtn "$DIR/Alfazo.app" "$APPS/Alfazo.app.new" && codesign --force -s - "$APPS/Alfazo.app.new" 2>/dev/null
  rm -rf "$APPS/Alfazo.app" && mv "$APPS/Alfazo.app.new" "$APPS/Alfazo.app"
fi

say "Done"
echo "Alfazo opens in the browser now. From now on, open it from Applications. You can close this window."
if [ -z "$ALFAZO_NO_OPEN" ]; then
  open "$APPS/Alfazo.app"
fi
}
main; exit
