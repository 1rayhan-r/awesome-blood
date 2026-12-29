import { execute } from "./runtime";
const library = Object.values(import.meta.glob<string>("/playground/std/*.blood", {
  query: "?raw", import: "default", eager: true,
}));

let compiler: WebAssembly.Module | undefined;
self.onmessage = async ({ data: { source, url } }) => {
  try {
    if (!source.trim()) throw Error("Enter a Blood program first.");
    if (source.includes("\0") || new TextEncoder().encode(source).length > 65536) {
      throw Error("Use a single UTF-8 file under 64 KiB without NUL characters.");
    }
    if (!compiler) {
      self.postMessage({ progress: "Loading compiler…" });
      const response = await fetch(url);
      if (!response.ok || !response.body) throw Error("Compiler download failed. Try again.");
      const compressed = new Uint8Array(await response.arrayBuffer());
      // A host may already have applied Content-Encoding: gzip.
      const bytes = compressed[0] === 31 && compressed[1] === 139
        ? await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()
        : compressed;
      compiler = await WebAssembly.compile(bytes);
    }
    self.postMessage({ progress: "Running…" });
    const output = execute(compiler, [source, ...library].join("\0"));
    if (output.startsWith("+")) {
      self.postMessage({ result: output.slice(1) });
      return;
    }
    const diagnostic = /^@(\d+) (.*)$/s.exec(output);
    if (diagnostic) {
      const prefix = new TextEncoder().encode(source).slice(0, Number(diagnostic[1]));
      const lines = new TextDecoder().decode(prefix).split("\n");
      throw Error(`main.blood:${lines.length}:${lines.at(-1)!.length + 1}\n${diagnostic[2]}`);
    }
    throw Error(output.replace(/^!/, "") || "The compiler returned no output.");
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : "The compiler could not finish this program." });
  }
};
