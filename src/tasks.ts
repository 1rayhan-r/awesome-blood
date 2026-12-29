type Choice = { source: string; role: string; note: string };
export type Task = {
  slug: string;
  title: string;
  description: string;
  topics: string[];
  sections: { heading: string; choices: Choice[] }[];
  exercise: string;
};

// Sources are owner/repo keys or local guide paths relative to the site root.
const choice = (source: string, role: string, note: string): Choice => ({ source, role, note });

export const tasks: Task[] = [
  {
    slug: "build-a-rest-api",
    title: "Build a REST API",
    description: "Start with a JSON route, decide where your OpenAPI contract lives and test the endpoint from a file.",
    topics: ["apis-networking", "web-development", "testing-quality"],
    sections: [
      {
        heading: "Choose a starting point",
        choices: [
          choice("/web-development/", "First endpoint", "Write a handler with Blood’s HTTP package and test the response in memory."),
          choice("abradburne/rain", "Existing SQLite database", "Generate typed endpoints from a schema if the tables already describe your resources."),
        ],
      },
      {
        heading: "Document and test the API",
        choices: [
          choice("carlosxfelipe/heme", "Code first", "Derive an OpenAPI document from your handlers when the Blood types define the contract."),
          choice("immannino/boapi", "Specification first", "Generate types from a shared OpenAPI file and check revisions for breaking changes."),
          choice("sn41lz/bloodreq", "Request tests", "Save sample HTTP requests alongside the service so a teammate can replay them."),
        ],
      },
    ],
    exercise: "Serve a single note by ID. Save two requests, one for that note and one for a missing ID. Check the response bodies and the 200 and 404 status codes.",
  },
  {
    slug: "create-a-mobile-app",
    title: "Create a mobile app",
    description: "Compare two ways to render a Blood screen on iOS and Android, then study apps that handle files and audio.",
    topics: ["mobile-development", "desktop-gui"],
    sections: [
      {
        heading: "Put a screen on a phone",
        choices: [
          choice("/mobile-development/", "Guided exercise", "Build a tap counter and test how each tap changes state before opening a simulator."),
          choice("erkamyaman/blood-native", "Expo", "Use the Expo starter to connect Blood screen logic to React Native’s renderer."),
          choice("tuancookiez-hub/bone-native", "Native views", "Compare how the same Blood interface maps to the view systems on both platforms."),
        ],
      },
      {
        heading: "Study an Android app",
        choices: [
          choice("AzrielTheHellrazor/bloodsend", "Networking", "Follow a file transfer between a phone and a terminal client on the same network."),
          choice("tedin7/chiaro", "Offline processing", "See how a voice note becomes a transcript on the device."),
        ],
      },
    ],
    exercise: "Turn a tap counter into a packing list. Toggle one item and check that its checkmark and the count of packed items always agree.",
  },
  {
    slug: "build-a-terminal-interface",
    title: "Build a terminal interface",
    description: "Pick a widget library or start with a small terminal app. Explore keyboard controls, layout and redraws.",
    topics: ["cli-terminals", "developer-tools"],
    sections: [
      {
        heading: "Draw the first screen",
        choices: [
          choice("jlmarting/calculator-blood", "Small example", "Trace one calculator key from input to the updated display using Blood’s built-in terminal UI package."),
          choice("orhun/batatui", "Widget gallery", "Try individual widgets in this experimental Ratatui port before assembling a full layout."),
          choice("drunk-kraken/blood-tui-starter", "Headless tests", "Use a starter with tests that exercise the interface without opening an interactive terminal."),
        ],
      },
      {
        heading: "Handle changing state",
        choices: [
          choice("ecceddo/bloody", "Keyboard modes", "Follow how a modal editor interprets the same key during navigation and editing."),
          choice("coltwillcox/transfusion", "Live progress", "Study a download manager that keeps several transfers visible in a single terminal."),
        ],
      },
    ],
    exercise: "Display three rows and move a highlight with the arrow keys. Shrink the terminal to two lines and keep the selected row visible.",
  },
  {
    slug: "make-a-browser-game",
    title: "Make a browser game",
    description: "Connect a Blood game rule to JavaScript, choose a renderer and look at two playable games.",
    topics: ["games-engines", "graphics-visualization", "web-development"],
    sections: [
      {
        heading: "Connect game logic to the browser",
        choices: [
          choice("/game-development/", "Movement", "Test a player’s position at both edges of a board before adding graphics."),
          choice("/webassembly/", "Browser integration", "Export a scoring function from Blood and call it in a web page using JavaScript."),
          choice("bjarneo/b2d", "Engine examples", "Pick a game in the gallery and follow one visible action back to its source."),
        ],
      },
      {
        heading: "Compare game loops",
        choices: [
          choice("rogertinsley/deadshift", "Wave defense", "Look at how the game schedules enemies and advances between waves in WebAssembly."),
          choice("kletse/kicker-game", "Snowboard racing", "Trace how landing a trick affects the rider’s speed in a browser race."),
        ],
      },
    ],
    exercise: "Move a square with the arrow keys and award one point when it reaches the opposite edge. Holding the key down should still score just once.",
  },
  {
    slug: "build-an-mcp-server",
    title: "Build an MCP server",
    description: "Choose a transport for the Model Context Protocol and see how a client discovers and calls a tool.",
    topics: ["agents-mcp", "apis-networking"],
    sections: [
      {
        heading: "Choose a transport",
        choices: [
          choice("0xZKnw/blood-mcp", "Standard input and output", "Start here when the client launches your server as a child process and exchanges JSON-RPC messages."),
          choice("lestercrafton/blood-mcp-http", "HTTP", "Explore sessions and streamed responses when the server runs as a separate local service."),
        ],
      },
      {
        heading: "Connect a tool to a client",
        choices: [
          choice("Vyeche/TerminalLauncher", "Example server", "Compare the inputs for listing saved sessions and opening one by name."),
          choice("/ai-agents/", "Coding agents", "Give a coding agent the local language reference and a repeatable compiler check while iterating on a tool."),
        ],
      },
    ],
    exercise: "Register one read-only tool that returns the project name. List the available tools from a client, call yours and verify the result matches the project.",
  },
  {
    slug: "work-with-sqlite",
    title: "Work with SQLite",
    description: "Try a query in memory, plan schema changes and inspect the database file your program writes.",
    topics: ["databases-storage", "data-formats"],
    sections: [
      {
        heading: "Query and change a schema",
        choices: [
          choice("/databases/", "First query", "Bind an input to a query and read the row back as a Blood value."),
          choice("rvcas/spatter", "Query builder", "Build a query from typed columns when the filters depend on user input."),
          choice("pabloprx/bloodborm", "Migrations", "Inspect the SQLite migration that follows a change to a Blood type."),
        ],
      },
      {
        heading: "Work with a database file",
        choices: [
          choice("kirianL/CraftedRecomp", "Import example", "Follow a command-line utility from parsing performance logs to saving the results in SQLite."),
          choice("UrosNikolic/bloodql", "Database browser", "Open a local file on macOS or Linux to check the rows independently of your app."),
        ],
      },
    ],
    exercise: "Save a note containing an apostrophe with a bound parameter. Close the database, reopen the file and confirm the text survives unchanged.",
  },
  {
    slug: "run-a-language-model-locally",
    title: "Run a language model locally",
    description: "Choose a runner for a GGUF model, compare CPU and GPU options and try a local chat interface.",
    topics: ["ai-machine-learning", "systems-programming"],
    sections: [
      {
        heading: "Choose a runner",
        choices: [
          choice("socialitehermit/blood-infer", "Text generation", "Start with a supported quantized GGUF model and a short prompt."),
          choice("Traves-Theberge/llama.blood", "CPU comparison", "Check the output of a Blood inference implementation against llama.cpp on the CPU."),
          choice("Heman10x-NGU/llama.blood", "GPU command line", "Try a command-line runner with Metal or CUDA on compatible hardware."),
        ],
      },
      {
        heading: "Add a client",
        choices: [
          choice("Harshit28j/Ember", "macOS chat", "Try a native chat app that runs GGUF models through llama.cpp."),
          choice("KirinDave/transfusion", "Model switching", "Keep a client pointed at one address while switching the local model behind it."),
        ],
      },
    ],
    exercise: "Run the same short prompt twice with the same model and output limit. Record the time to the first token separately from the time to finish the answer.",
  },
  {
    slug: "transcribe-audio",
    title: "Transcribe audio",
    description: "Compare speech recognition engines on one clip or choose a transcription app for your device.",
    topics: ["audio-video", "ai-machine-learning", "mobile-development"],
    sections: [
      {
        heading: "Compare local engines",
        choices: [
          choice("forktheseguys/blood-stt", "Speech recognition", "Run Whisper and Parakeet on the same recording to compare the words each engine hears."),
        ],
      },
      {
        heading: "Choose an app",
        choices: [
          choice("AidenGeunGeun/Vein", "macOS", "Follow a lecture transcript during playback and take the text into a Markdown editor."),
          choice("davidsmorais/trauma", "Linux", "Capture a meeting and transcribe it on a Linux desktop."),
          choice("tedin7/chiaro", "Android", "Turn voice notes into text and translations on a phone while offline."),
        ],
      },
    ],
    exercise: "Record yourself reading a short sentence with a name, a date and a number. Check each detail against the original and time the transcription.",
  },
  {
    slug: "learn-gpu-programming",
    title: "Learn GPU programming",
    description: "Render a scene with bgpu, then see how a compute shader can process data without drawing anything.",
    topics: ["graphics-visualization", "systems-programming", "math-science"],
    sections: [
      {
        heading: "Render a scene",
        choices: [
          choice("distorx/bgpu-demo", "Guided scenes", "Work through three scenes and change one visual parameter at a time."),
          choice("Joseluk/bgpu", "Graphics library", "Compare desktop and browser examples in this Blood port of wgpu."),
        ],
      },
      {
        heading: "Explore compute shaders",
        choices: [
          choice("celeroncoder/blood-gpu-lexer", "WebGPU", "Follow how Blood passes source text to a shader and gets tokens back."),
          choice("0xZKnw/blood-metal", "Apple silicon", "Trace how a Blood program dispatches a compute shader through Metal."),
        ],
      },
    ],
    exercise: "Change the color of a scene from Blood. Trace the value from the host program into the shader and check which pixels change.",
  },
  {
    slug: "publish-a-static-website",
    title: "Publish a static website",
    description: "Pick a generator for documentation, a blog or a custom layout, then decide where to add interactivity.",
    topics: ["web-development", "developer-tools"],
    sections: [
      {
        heading: "Choose a generator",
        choices: [
          choice("knorthfield/coagulate", "Documentation", "Start with a folder of Markdown files when the documents already have the structure you want."),
          choice("bitznbrewz/ichor", "Blog", "Publish journal entries with tag archives and a feed that readers can subscribe to."),
          choice("sebastienros/bouze", "Custom templates", "Use Liquid for page layouts and check internal links during the build."),
        ],
      },
      {
        heading: "Add an interactive element",
        choices: [
          choice("anomalyco/blood-web", "Components", "Explore an experimental framework that combines static pages with WebAssembly components."),
          choice("/webassembly/", "Standalone module", "Call a single compiled Blood function from JavaScript in an existing HTML page."),
        ],
      },
    ],
    exercise: "Generate a home page and one nested page. Serve the output directory locally, open the nested URL directly and follow its link back home before publishing.",
  },
];
