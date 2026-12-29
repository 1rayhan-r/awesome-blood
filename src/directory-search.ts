import type { Resource } from "./catalog";
import { directoryMeta, typeLabels } from "./discovery";

const container = document.querySelector<HTMLElement>(".browse")!;
const byType = container.dataset.mode === "type";
const fixedTopic = container.dataset.topic!;
const picks: string[] = JSON.parse(container.dataset.picks!);
const form = document.querySelector<HTMLFormElement>("form.search")!;
const input = form.querySelector("input")!;
const select = document.querySelector<HTMLSelectElement>("#group")!;
const topicFilter = document.querySelector<HTMLSelectElement>("#topic-filter");
const chips = [...container.querySelectorAll<HTMLButtonElement>("[data-type]")];
const rail = [...container.querySelectorAll<HTMLAnchorElement>(".rail a[data-key]")];
const switchView = document.querySelector<HTMLAnchorElement>(byType ? '[data-mode-link="topic"]' : '[data-mode-link="type"]')!;
const switchPath = switchView.pathname;
const filters = container.querySelector<HTMLElement>(".directory-filters")!;
const list = document.querySelector("#results ul")!;
const row = list.firstElementChild!;
const more = document.querySelector<HTMLButtonElement>("#results button")!;
const status = document.getElementById("matches")!;
const message = container.querySelector<HTMLElement>(".nothing")!;
const query = new URLSearchParams(location.search);
const requested = query.get("type") || "";
let type = (byType ? rail.some(a=>a.dataset.key===requested) : chips.some(b=>b.dataset.type===requested)) ? requested : "";
if (topicFilter && [...topicFilter.options].some(o => o.value === query.get("topic"))) {
  topicFilter.value = query.get("topic")!;
}
let items: Promise<Resource[]> | undefined;
let matches: Resource[] = [];
let revision = 0;

function updateControls() {
  if (byType) {
    select.value = type;
    document.getElementById("group-title")!.textContent = typeLabels[type] || "All types";
    for (const link of rail) {
      if (link.dataset.key === type) link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    }
  }
  for (const button of chips) button.setAttribute("aria-pressed", String(button.dataset.type === type));
  // Carry the current selection when switching between topic and type.
  const next = new URL(topicFilter?.selectedOptions[0].dataset.href || switchPath, location.origin);
  if (!byType && fixedTopic) next.searchParams.set("topic", fixedTopic);
  if (type) next.searchParams.set("type", type);
  if (input.value.trim()) next.searchParams.set("q", input.value.trim());
  switchView.href = next.href;
}

function show(append = false) {
  if (!append) list.replaceChildren();
  const start = list.childElementCount;
  for (const item of matches.slice(start, start + 40)) {
    const next = row.cloneNode(true) as HTMLLIElement;
    next.querySelector("a")!.href = item.href;
    next.querySelector("strong")!.textContent = item.name;
    next.querySelector("small")!.textContent = directoryMeta(item);
    next.querySelector("span")!.textContent = item.description;
    list.append(next);
  }
  const n = matches.length;
  status.textContent = n.toLocaleString("en-US") + (n === 1 ? " resource" : " resources");
  more.hidden = list.childElementCount >= n;
  message.hidden = n > 0;
  if (!n) message.textContent = "No matches. Try another keyword or clear a filter.";
}

async function search(append = false) {
  const request = ++revision;
  updateControls();
  const topic = topicFilter?.value || fixedTopic;
  const term = input.value.toLowerCase().trim();
  const url = new URL(location.href);
  for (const [k,v] of Object.entries({q:input.value.trim(),type,topic:topicFilter?.value})) {
    if (v) url.searchParams.set(k,v);
    else url.searchParams.delete(k);
  }
  history.replaceState(null,"",url);
  if (!items) status.textContent = "Loading…";
  items ??= fetch(container.dataset.json!).then(response=>{
    if (!response.ok) throw Error();
    return response.json();
  });
  let all: Resource[];
  try { all = await items; }
  catch {
    if (request === revision) {
      items = undefined;
      message.hidden = false;
      status.textContent = "Search unavailable";
      message.textContent = "Could not load the directory. Try again or browse the README sections.";
    }
    return;
  }
  if (request !== revision) return;
  const words = term.split(/\s+/);
  const exact: Resource[] = [], named: Resource[] = [], other: Resource[] = [];
  for (const item of all) {
    if ((topic && !item.topics.includes(topic)) || (type && item.type !== type)) continue;
    if (!term) { other.push(item); continue; }
    const name = item.name.toLowerCase(), key = item.repo?.toLowerCase();
    const names = name + " " + (key ?? "");
    if (name === term || key === term) exact.push(item);
    else if (words.every(w=>names.includes(w))) named.push(item);
    else {
      const text = [names,item.description,item.type,item.label,item.group,...item.platforms,...item.targets,...item.topics].join(" ").toLowerCase();
      if (words.every(w=>text.includes(w))) other.push(item);
    }
  }
  if (picks.length) {
    const rank = (x:Resource) => {const i=picks.indexOf(x.href); return i<0?picks.length:i};
    other.sort((a,b)=>rank(a)-rank(b));
  }
  matches = [...exact,...named,...other];
  show(append);
}

function setType(value:string) {
  type = value;
  search();
}
select.addEventListener("change",()=>{
  if (byType) setType(select.value);
  else location.assign(select.selectedOptions[0].dataset.href!);
});
topicFilter?.addEventListener("change",()=>search());
if (byType) rail.forEach(a=>a.addEventListener("click",event=>{
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  setType(a.dataset.key!);
}));
chips.forEach(b=>b.addEventListener("click",()=>setType(b.dataset.type!)));
more.addEventListener("click",()=>search(true));
input.addEventListener("input",()=>search());
form.addEventListener("submit",event=>{event.preventDefault(); search()});
document.addEventListener("keydown",event=>{
  if (event.key === "/" && !event.metaKey && !event.ctrlKey && event.target!==input) {
    event.preventDefault();
    input.focus();
  }
});
filters.hidden = form.hidden = false;
input.value = query.get("q") || "";
more.hidden = Number(container.dataset.count) <= list.childElementCount;
updateControls();
const sidebar = container.querySelector<HTMLElement>(".rail")!;
const active = rail.find(link => link.hasAttribute("aria-current"));
if (active && active.offsetTop > sidebar.clientHeight / 2) {
  sidebar.scrollTop = active.offsetTop - sidebar.clientHeight / 2;
}
if (input.value || type || topicFilter?.value) search();
