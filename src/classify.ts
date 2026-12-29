import classifications from "./data/classifications.json" with { type: "json" };

export const topics = {
  "ai-machine-learning": "AI & machine learning",
  "agents-mcp": "Agents & MCP",
  "web-development": "Web development",
  "apis-networking": "APIs & networking",
  "databases-storage": "Databases & storage",
  "data-formats": "Data formats & parsing",
  "cli-terminals": "CLI & terminals",
  "desktop-gui": "Desktop & GUI",
  "mobile-development": "Mobile development",
  "games-engines": "Games & engines",
  "graphics-visualization": "Graphics & visualization",
  "audio-video": "Audio & video",
  "systems-programming": "Systems programming",
  "embedded-hardware": "Embedded & hardware",
  "security-authentication": "Security & authentication",
  "cloud-infrastructure": "Cloud & infrastructure",
  "languages-compilers": "Languages & compilers",
  "math-science": "Mathematics & science",
  "developer-tools": "Developer tools",
  "testing-quality": "Testing & quality",
} as const;

export type Topic = keyof typeof topics;
type Kind = "Library" | "Framework" | "App" | "Game" | "Tool" | "Example" | "Guide" | "Other";
type Resource = {
  name: string;
  repo?: string;
  description: string;
  label: string;
  group?: string;
  href: string;
  tags: string[];
};

// Prefer the editorial group. Mixed groups such as “Creative tools” need
// evidence from the individual entry to distinguish audio from graphics.
const sections: Record<string, Topic> = {
  "Editors and tooling": "developer-tools",
  "Editors and language tools": "developer-tools",
  "Git and version control": "developer-tools",
  "Developer tools": "developer-tools",
  "Testing and verification": "testing-quality",
  "Compiler and performance": "testing-quality",
  "Language": "languages-compilers",
  "Tutorials and exercises": "languages-compilers",
  "Tools": "developer-tools",
  "Command line and terminals": "cli-terminals",
  "Web and APIs": "apis-networking",
  "Data and storage": "databases-storage",
  "UI and graphics": "graphics-visualization",
  "Networking and protocols": "apis-networking",
  "Systems programming": "systems-programming",
  "Language bindings": "languages-compilers",
  "Math and science": "math-science",
  "File formats and text": "data-formats",
  "Audio": "audio-video",
  "Security and authentication": "security-authentication",
  "Game engines": "games-engines",
  "Browsers and web servers": "web-development",
  "Data and machine learning": "ai-machine-learning",
  "Interpreters and compilers": "languages-compilers",
  "Shell utilities": "cli-terminals",
  "Mobile apps": "mobile-development",
  "Hardware and embedded devices": "embedded-hardware",
  "Coding agents": "agents-mcp",
  "Audio and video apps": "audio-video",
  "Desktop utilities": "desktop-gui",
  "Web apps": "web-development",
  "Operating systems": "systems-programming",
};

// Match whole terms in names, summaries and GitHub topics. A project can
// address several use cases, independently of its implementation language.
const signals: Record<Topic, RegExp> = {
  "ai-machine-learning": /\b(ai|ml|llms?|llama|gguf|openai|gpt|claude|ollama|whisper|onnx|machine learning|deep learning|neural|inference|transformers?|tensors?|embeddings?|speech recognition|computer vision|language models?)\b/,
  "agents-mcp": /\b(agents?|agentic|mcp|model context protocol|claude code|codex|opencode|copilot|tool calling)\b/,
  "web-development": /\b(web|websites?|webpages?|browser automation|frontend|front end|html5?|css|javascript|jsx|react|vite|dom|browser extensions?|server side rendering|static site|webgl2?|webgpu)\b/,
  "apis-networking": /\b(apis?|network(?:ing|ed|s)?|https?\d?|websockets?|json rpc|rpc|grpc|server|graphql|restful|tcp|udp|dns|quic|smtp|mqtt|proxy|ssh|sockets?|packets?|peer to peer|sse|mcp)\b/,
  "databases-storage": /\b(databases?|sql(?:ite)?\d?|postgres(?:ql)?|mysql|clickhouse|redis|duckdb|orm|mongodb|key value|storage|object store|data store|b tree|full text search)\b/,
  "data-formats": /\b(parsers?|parsing|serialization|deserialization|parse|data formats?|file formats?|csv|yaml|toml|jsonl?|xml|markdown|protobuf|pdf|parquet|msgpack|base64|unicode|encodings?|text processing)\b/,
  "cli-terminals": /\b(clis?|tui|terminals?|command line|shells?|console|dotfiles|bgrep|bash|zsh|tmux|powershell|ncurses|ansi|stdin|stdout)\b/,
  "desktop-gui": /\b(desktop|gui|gtk\d?|qt\d?|appkit|swiftui|menu bar|menubar|system tray|window manager|wayland|x11|ui|keyboard launcher|file explorer|task manager|widgets?|graphical user interface|ui toolkit)\b/,
  "mobile-development": /\b(mobile|android|ios|ipad(?:os)?|iphone|expo|react native|flutter)\b/,
  "games-engines": /\b(games?|gaming|gamedev|gameplay|arcade|rpg|roguelike|multiplayer|platformer|shooter|puzzles?|sudoku|minecraft|gameboy|game boy|godot|raylib|chess|monopoly|tetris|webxr)\b/,
  "graphics-visualization": /\b(graphics|visuali[sz](?:e|er|ation)s?|diagrams?|vector outlines|sketch|typeface|slide decks?|animated|charts?|plotting|plots|3d|2d|svg|canvas|png|jpeg|pixels?|animation|shaders?|ray tracing|render(?:ing|er)?|opengl|webgl2?|webgpu|vulkan|cad|typography|image processing)\b/,
  "audio-video": /\b(audio|video|music|midi|sound|speech|transcrib\w*|transcri(?:pt|ption)s?|dictation|voice|stt|tts|whisper|podcasts?|playback|ffmpeg|wav|mp[34]|flac|synthesi[sz]er|recordings?|instruments?|media clips?|looper|microphone|webcam|subtitles?|screen record\w*)\b/,
  "systems-programming": /\b(systems programming|low level|microvm|kvm|disk usage|kernel|operating system|allocators?|memory management|file systems?|filesystems?|multithreading|simd|ffi|libc|syscalls?|posix|virtual machines?|emulators?|firmware|drivers?)\b/,
  "embedded-hardware": /\b(hardware|embedded systems?|bare metal|microcontrollers?|raspberry pi|arduino|firmware|esp32\w*|fpga|sensors?|robotics|iot|usb|bluetooth|gpio|serial port)\b/,
  "security-authentication": /\b(security|authentication|authorization|auth|oauth2?|jwt|passwords?|passkeys?|encryption|cryptography|tls|certificates?|secrets?|sandbox(?:ed|ing)?|keychain|sso|webauthn)\b/,
  "cloud-infrastructure": /\b(cloud|cloudflare|infrastructure|docker|kubernetes|k8s|aws|azure|gcp|serverless|devops|terraform|deploy(?:ment|ments)?|ci cd|github actions|self hosted)\b/,
  "languages-compilers": /\b(compilers?|interpreters?|standard library|language features|learn blood|programming languages?|bytecode|syntax|lexer|type checker|llvm|assembly language|jit|ast|tree sitter|language server|lsp|transpiler|bindings|interop(?:erability)?)\b/,
  "math-science": /\b(math(?:ematics)?|scientific|physics|algebra|geometry|calculus|statistics|probability|simulations?|mandelbrot|algorithms?|numerical|matrices|matrix multiplication|astronomy|chemistry|biology|bioinformatics|signal processing)\b/,
  "developer-tools": /\b(developer tools?|development tools?|devtools|toolchain|code editors?|ide|diagnostics|vscode|vs code|neovim|vim|emacs|git|debugg\w*|lsp|lint(?:er|ing)?|formatter|build system|package manager|profil(?:er|ing))\b/,
  "testing-quality": /\b(tests?|testing|tester|benchmarks?|benchmarking|fuzz(?:er|ing)?|verification|model checking|regression|mock(?:s|ing)?|lint(?:er|ing)?|assertions?|code coverage|conformance)\b/,
};

const platforms = {
  Linux: /\b(linux|ubuntu|debian|fedora|nixos|hyprland|wayland|wsl2?)\b/,
  macOS: /\b(macs?|macos|mac os|os x|macbook|appkit|cocoa)\b/,
  Windows: /\b(windows|win32|win64|winui)\b/,
  iOS: /\b(ios|iphone|ipad(?:os)?)\b/,
  Android: /\b(android|fdroid)\b/,
  Web: /\b(browsers?|in the web|on the web|web (?:apps?|games?|clients?|pages?|ui|frontends?|platform|version)|webgl2?|webgpu|webxr|pwa)\b/,
};

const targets = {
  Native: /\b(native|bare metal|machine code)\b/,
  WebAssembly: /\b(webassembly|wasm(?:32|64)?|wasi)\b/,
};

// Explicit fields take precedence over labels inferred from project metadata.
type Override = { type?: Kind; topics?: Topic[]; platforms?: string[]; targets?: string[] };
const overrides = new Map(Object.entries(classifications).map(([key, value]) => [key.toLowerCase(), value as Override]));

function kindOf({ label, group, name }: Resource, text: string): Kind {
  if (label === "Code examples") return "Example";
  if (label === "Official resources") {
    if (name === "Blood compiler") return "Tool";
    if (name === "Standard library") return "Library";
    return /guides|packages|errors/i.test(name) ? "Guide" : "Other";
  }
  if (label === "Getting started" || label === "Tutorials and exercises" || /\bguide$/i.test(name)) return "Guide";
  const section = group || label;
  if (section === "Graphics and games") return "Game";
  if (section === "Interpreters and compilers") return "Tool";
  if (label === "Editors and tooling" || label === "Developer tools" || group === "Shell utilities") return "Tool";
  if (/\bframework\b/.test(text) && !/\bframework (agnostic|independent)\b/.test(text)) return "Framework";
  if (label === "Libraries") return "Library";
  if (label === "Apps & projects") return "App";
  if (/\b(tutorials?|learn blood|interactive lessons|learning guide|handbook|cheatsheet|cheat sheet|cookbook)\b/.test(text)) return "Guide";
  if (/\b(examples?|sample project|sample app|hello world|demo|proof of concept|playground)\b/.test(text)) return "Example";
  if (/\b(librar(?:y|ies)|sdk|bindings|toolkit|crate|header only|parser combinators?|game engine|serialization library|module for|package for)\b/.test(text)) return "Library";
  if (label === "Testing and verification" || label === "Compiler and performance") return "Tool";
  if (/\b(game|arcade|platformer|roguelike|dungeon crawl|multiplayer|shooter)\b/.test(text) && !/\bgame (engine|development|server|editor|tools?)\b/.test(text)) return "Game";
  if (/\b(apps?|application|desktop client|task manager|file explorer|terminal emulator|menu bar|web server|desktop environment|operating system|editor|player|viewer|browser extension|note taking|transcriber|dictation)\b/.test(text)) return "App";
  if (/\b(tools?|utility|analyzer|cli|tui|command line|linter|formatter|compiler|interpreter|debugger|extension|plugin|agent|daemon|benchmark|mcp server|launcher|profiler|disk cleaner|disk usage|file manager|command runner|terminal multiplexer|package manager|build system|test runner|screenshot tool|load tester|web crawler|code generator)\b/.test(text)) return "Tool";
  return "Other";
}

function matches(rules: Record<string, RegExp>, text: string): string[] {
  return Object.keys(rules).filter(key => rules[key].test(text));
}

export function classify(input: Resource): { type: string; topics: Topic[]; platforms: string[]; targets: string[] } {
  const { name, repo, description, label, group, tags } = input;
  // Neither repository owners nor the fallback for an absent GitHub summary
  // are evidence about what a project does.
  const summary = description.endsWith("Blood source counts and GitHub activity.") ? "" : description;
  const identity = [name === repo ? "" : name, repo?.split("/")[1], ...tags].join(" ").replace(/[-_]+/g, " ");
  // Lowercase “windows” commonly refers to UI elements on Linux or macOS.
  const prose = summary.replace(/\bwindows\b/g, "").replace(/[-_]+/g, " ");
  const text = (identity + " " + prose).toLowerCase();
  const override = overrides.get(repo?.toLowerCase() ?? "");
  const type = override?.type ?? kindOf(input, text);
  const found = new Set<Topic>();
  const primary = sections[group ?? ""] ?? sections[label];
  if (primary) found.add(primary);
  if (type === "Game") found.add("games-engines");
  for (const topic of Object.keys(topics) as Topic[]) {
    if (signals[topic].test(text)) found.add(topic);
  }
  if (group === "Creative tools" && !found.has("audio-video")) found.add("graphics-visualization");
  if (group === "Desktop and terminal apps" && !found.has("cli-terminals")) found.add("desktop-gui");
  return {
    type,
    topics: [...(override?.topics ?? found)],
    platforms: override?.platforms ?? matches(platforms, group === "Web apps" ? text + " web app" : text),
    targets: override?.targets ?? matches(targets, text.replace(/\b(?:react|cloud) native\b/g, "")),
  };
}
