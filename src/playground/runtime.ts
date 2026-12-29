// One fresh WASI instance per run. Only in-memory stdin/stdout are provided.
export function execute(module: WebAssembly.Module, input: string): string {
  const bytes = new TextEncoder().encode(input);
  let position = 0;
  let length = 0;
  const output: Uint8Array[] = [];
  let memory: WebAssembly.Memory;

  function transfer(read: boolean, iov: number, count: number, result: number) {
    const view = new DataView(memory.buffer);
    let total = 0;
    for (let i = 0; i < count; ++i) {
      const ptr = view.getUint32(iov + i * 8, true);
      const size = view.getUint32(iov + i * 8 + 4, true);
      const buffer = new Uint8Array(memory.buffer, ptr, size);
      if (read) {
        const part = bytes.subarray(position, position + size);
        buffer.set(part);
        position += part.length;
        total += part.length;
        if (part.length < size) break;
      } else {
        length += size;
        if (length > 256 * 1024) throw Error("Output exceeds 256 KiB.");
        output.push(buffer.slice());
        total += size;
      }
    }
    view.setUint32(result, total, true);
    return 0;
  }

  const done = new Error("Compiler exited");
  const { exports } = new WebAssembly.Instance(module, {
    wasi_snapshot_preview1: {
      fd_read: (fd: number, ptr: number, n: number, out: number) => fd === 0 ? transfer(true, ptr, n, out) : 8,
      fd_write: (fd: number, ptr: number, n: number, out: number) => fd === 1 || fd === 2 ? transfer(false, ptr, n, out) : 8,
      proc_exit: (code: number) => { if (code) throw Error(`Compiler exited with status ${code}`); throw done; },
    },
    env: { close: () => -1, fchmod: () => -1 },
  });
  memory = exports.memory as WebAssembly.Memory;
  try {
    (exports._start as () => void)();
  } catch (error) {
    if (error !== done) throw error;
  }
  const decoder = new TextDecoder();
  return output.map(chunk => decoder.decode(chunk, { stream: true })).join("") + decoder.decode();
}
