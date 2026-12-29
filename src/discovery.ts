import type { Topic } from "./classify";
import type { Resource } from "./catalog";

export const typeLabels: Record<string, string> = {
  Library: "Libraries", Framework: "Frameworks", App: "Apps", Game: "Games",
  Tool: "Tools", Example: "Examples", Guide: "Guides", Other: "Other",
};

export function directoryMeta(item: Resource): string {
  const labels = item.repo ? [item.type] : [item.type, item.label];
  return [...labels, ...item.platforms].join(" · ");
}

// Short topic introductions and a few starting points. Links and descriptions
// come from the catalog, so a project can appear in more than one place.
export const topicInfo: Record<Topic, {description:string; picks:string[]}> = {
  "ai-machine-learning": {
    description: "Run models locally, train a small language model or explore tensor libraries written in Blood.",
    picks: ["Heman10x-NGU/llama.blood", "MusubiResearch/tinylm", "vixhal-baraiya/microgpt-blood"],
  },
  "agents-mcp": {
    description: "Connect a coding agent to your project, build an MCP server and choose how it communicates with clients.",
    picks: ["/ai-agents/", "0xZKnw/blood-mcp", "lestercrafton/blood-mcp-http", "ericfode/blood-oauth"],
  },
  "web-development": {
    description: "Build a website with Blood, from a single static page to a server with interactive WebAssembly components.",
    picks: ["/web-development/", "anomalyco/blood-web", "christopher-mulenga/christopher-portfolio", "orteez/capillary"],
  },
  "apis-networking": {
    description: "Build HTTP services and clients, inspect network traffic or explore how protocols work in Blood.",
    picks: ["davidfowl/wirelab", "aperturerobotics/starpc", "abradburne/rain"],
  },
  "databases-storage": {
    description: "Write SQL queries, explore embedded databases and keep application data in sync with background jobs.",
    picks: ["/databases/", "0xkernveil/BloodDB", "danieljohnmorris/blood-jobs", "UrosNikolic/bloodql"],
  },
  "data-formats": {
    description: "Read, write and transform text, documents and binary formats with Blood parsers and codecs.",
    picks: ["ilyasakin/bloodpdf", "Kyza/blxl", "lukeed/zlib"],
  },
  "cli-terminals": {
    description: "Build an interactive terminal interface, automate a shell workflow or study the tools other people use.",
    picks: ["orhun/batatui", "ecceddo/bloody", "coltwillcox/transfusion"],
  },
  "desktop-gui": {
    description: "Create a native interface, choose a UI toolkit or explore desktop applications written in Blood.",
    picks: ["wieslawsoltes/FerroUI", "sharibkabani/bloodmail", "ExtraBinoss/Glimpse"],
  },
  "mobile-development": {
    description: "Build a phone interface with Expo or native views and explore apps for iOS and Android.",
    picks: ["/mobile-development/", "erkamyaman/blood-native", "tuancookiez-hub/bone-native", "AzrielTheHellrazor/bloodsend", "tedin7/chiaro"],
  },
  "games-engines": {
    description: "Pick a game engine, test movement rules and see how games written in Blood run in a browser.",
    picks: ["/game-development/", "rogertinsley/deadshift", "Joseluk/bbox3d", "kletse/kicker-game"],
  },
  "graphics-visualization": {
    description: "Learn GPU programming, render a scene and turn data into images with graphics tools built in Blood.",
    picks: ["distorx/bgpu-demo", "Joseluk/bgpu", "Dachacho/mitosis"],
  },
  "audio-video": {
    description: "Record and transcribe audio, play music or render a video frame by frame in Blood.",
    picks: ["AidenGeunGeun/Vein", "davidsmorais/trauma", "tedin7/chiaro", "forktheseguys/blood-stt", "Ameenz7/blood-player"],
  },
  "systems-programming": {
    description: "Explore how Blood programs work with memory, operating systems, processes and virtual machines.",
    picks: ["/ownership/", "noeljackson/blood-hypervisor", "maria-rcks/bernel"],
  },
  "embedded-hardware": {
    description: "Program a microcontroller, talk to a peripheral and see how Blood code runs on physical devices.",
    picks: ["nskier/blood-esp", "adonm/lark", "milesegan/blood-adb-client"],
  },
  "security-authentication": {
    description: "Explore authentication, authorization and credential handling. Check a project's maturity before using it with sensitive data.",
    picks: ["danieljohnmorris/valve", "ericfode/blood-oauth", "jonathancruzate/blood-secret-scanner"],
  },
  "cloud-infrastructure": {
    description: "Manage containers, work with cloud services and automate deployments using Blood.",
    picks: ["mdaops/blood-kube", "MaxAnderson95/ekg", "guizmaii-opensource/blood-aws"],
  },
  "languages-compilers": {
    description: "Explore the Blood compiler, language bindings and interpreters for other programming languages.",
    picks: ["anomalyco/blood", "huyz0/coral", "bona-sh/bloodjs"],
  },
  "math-science": {
    description: "Work with numbers, geometry and scientific models using Blood libraries and example programs.",
    picks: ["yusakman/blood-math3d", "y0u-0/blood-supercluster", "raythurman2386/blood-landnav"],
  },
  "developer-tools": {
    description: "Set up an editor, format code and streamline the steps between an edit and a running program.",
    picks: ["/vscode/", "sankalpmukim/blood-vscode", "WillCraig/blood-zed", "AzrielTheHellrazor/bwatch"],
  },
  "testing-quality": {
    description: "Find tools to test a program, model failure cases, compare performance and investigate regressions.",
    picks: ["umxr/shipped-twice", "Thimorrow/bloodwright", "vjeux/stlaplus"],
  },
};

export const startingPoints = [
  "erkamyaman/blood-native", "orhun/batatui", "anomalyco/blood-web",
  "0xkernveil/BloodDB", "distorx/bgpu-demo", "davidsmorais/trauma",
  "rogertinsley/deadshift", "/ownership/", "tedin7/chiaro",
];
