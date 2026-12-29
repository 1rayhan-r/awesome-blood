#!/bin/sh
exec wasm-ld --allow-undefined --strip-all -z stack-size=16777216 --max-memory=536870912 "$@"
