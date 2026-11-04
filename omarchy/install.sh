#!/usr/bin/env bash
set -euo pipefail
source_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
target="${XDG_CONFIG_HOME:-$HOME/.config}/omarchy/plugins/io.github.austinwilkerson.augustan"
mkdir -p "$target/i18n"
cp "$source_dir/"{manifest.json,BarWidget.qml,Calendar.js,Augustan-Calendar.html} "$target/"
cp "$source_dir/i18n/en.json" "$target/i18n/"
echo 'Installed Augustan Calendar. Add io.github.austinwilkerson.augustan through Omarchy bar settings.'
