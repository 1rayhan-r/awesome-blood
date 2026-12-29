#!/bin/sh
# Usage: playground/build.sh /path/to/clean/blood-0.0.26-checkout
# Pin to 5e39bf1df33b6f948a10ad29dc8060682bf0233d. Build from a disposable copy.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
out="$here/../public/playground"
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
cp -R "$1/compiler" "$1/std" "$1/pkg" "$temp/"
cd "$temp"
echo 'Workspace { members: ["std", "compiler", "pkg/**"] }' > workspace.blood
# Bring the compiler's in-memory workspace, linker and evaluator into its normal build.
head -n 226 compiler/check/try_catch_join_e2e_tests.blood > compiler/check/browser.blood
head -n 16 compiler/drive/defer_e2e_tests.blood > compiler/drive/browser_link.blood
sed -n '232,240p' compiler/drive/query_v2_tests.blood >> compiler/drive/browser_link.blood
sed -n '1p;36,39p' compiler/eval/interp_tests.blood > compiler/eval/browser.blood
sed -n '3p;829,831p' compiler/diag/render_tests.blood > compiler/diag/browser.blood
cp "$here/browser.blood" compiler/drive/awesome_browser.blood
cp "$here/result.blood" compiler/eval/browser_result.blood
export BLOOD_TOOLCHAIN=local BLOOD_TOOLCHAIN_AUTO=0 BLOOD_JOBS=6
export BLOOD_WASM_LD="$here/link.sh" BLOOD_CC="$(command -v clang)"
blood build blood.drive.browser_main --dev --opt z --target wasm32-wasip1 -o browser.wasm
gzip -9cn browser.wasm > "$out/compiler.wasm.gz"
