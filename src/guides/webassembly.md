---
title: "Blood and WebAssembly | Compile and run in a browser"
heading: "Blood and WebAssembly"
description: "Export a Blood function, compile it to a WebAssembly module and call it from JavaScript. Check the result in a browser with a tiny HTML page."
resources: ["C interoperability","Vita","Crows","blood-web"]
---

## Choose a target

Move the slider above from four hits to five. The score jumps from 8 to 20 as the bonus kicks in. The slider calls the same function you will build here. To edit the rule in the browser, choose **Score bonus** in the [playground](../playground/).

Choose `wasm32-unknown-unknown` for a module that a browser can load directly. The `wasm32-wasip1` target is for a host that supplies WASI services. This example only needs two integers crossing the JavaScript boundary, one argument and one result.

## Declare an export

Use Blood 0.0.26, a Clang installation with WebAssembly support and `wasm-ld` on your path. Run `blood new score` and enter the new folder. Replace `package.blood` with this manifest for a library. The `ffi` declaration allows the package to export a symbol called `points`.

```blood
Package {
    name: "score"
    version: "0.1.0"
    ffi: Ffi { symbols: ["points"] }
}
```

Replace `main.blood` with the function and its boundary test. The browser supplies a hit count from 0 to 10.

```blood
namespace score

@export("points")
pub fn points(hits: u32) -> u32 {
    let bonus: u32 = if hits >= 5 { 10 } else { 0 }
    hits * 2 + bonus
}

test "bonus starts at five" {
    assert points(4) == 8
    assert points(5) == 20
}
```

## Build the module

```sh
blood test
blood build score --target wasm32-unknown-unknown --emit cdylib --release -o score.wasm
```

If the compiler reports an undeclared symbol, compare the exact spelling in `@export` and `ffi.symbols`. If linking fails, check `wasm-ld --version`. The [WebAssembly guide](https://github.com/anomalyco/blood/blob/dev/docs/guide/ffi.md#webassembly) lists the linker settings.

## Call it from a browser

Save this as `index.html` next to `score.wasm`. The optional initializer runs once before the first call.

```html
<!doctype html>
<html lang="en">
<title>Score check</title>
<output id="result">Loading…</output>
<script type="module">
  const response = await fetch("./score.wasm")
  const bytes = await response.arrayBuffer()
  const { instance } = await WebAssembly.instantiate(bytes)
  const api = instance.exports
  api.__wasm_call_ctors?.()
  document.querySelector("#result").value = api.points(5)
</script>
</html>
```

Serve the folder locally with `python3 -m http.server 8000 --bind 127.0.0.1`. Visit `http://127.0.0.1:8000/` and look for **20**. Change the argument to 4, refresh and check for **8**. Stop the server with Ctrl+C.

See how [Vita](../written-in-blood/acifani/vita/) uses WebAssembly to update a simulation. The same separation works for [game movement](../game-development/). Keep the rules in Blood and let the browser handle input and drawing. For details at the boundary, [compare how Blood and JavaScript handle numbers](../blood-vs-javascript/).
