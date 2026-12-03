// parity: macos windows linux
// A container's Terminal keeps its commands for ↑ and ↓ after its page is left and opened again (#1175),
// and each container has its own.
const results = [];
const test = (name, fn) => { try { fn(); results.push("PASS " + name); } catch (e) { results.push("FAIL " + name + ": " + e.message); } };
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + " want " + JSON.stringify(b)); };
const C = (id) => ({ Id: id, Names: ["/" + id], Image: "redis:alpine", State: "running", Ports: [] });
kiri.on({ type: "lists", containers: [C("redis"), C("web")], images: [], volumes: [], networks: [] });
show("containers");

const input = () => document.getElementById("term-in");
const terminal = (id) => { openDetail(id); setTab("terminal"); };
const run = (cmd) => { input().value = cmd; document.getElementById("term-form").requestSubmit(); };
const key = (k) => input().dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
const up = () => { key("ArrowUp"); return input().value; };
const down = () => { key("ArrowDown"); return input().value; };

terminal("redis");
["ls", "pwd", "whoami"].forEach(run);

test("↑ recalls the commands of this visit", () => {
  eq([up(), up(), up(), up(), down()], ["whoami", "pwd", "ls", "ls", "pwd"], "↑ ↑ ↑ ↑ ↓");
});
test("after leaving the page and opening it again, ↑ still recalls them", () => {
  closeDetail();
  show("containers");
  terminal("redis");
  eq([up(), up(), up(), down(), down()], ["whoami", "pwd", "ls", "pwd", "whoami"], "↑ ↑ ↑ ↓ ↓");
});
test("another container has its own history", () => {
  terminal("web");
  eq(up(), "", "web has no commands yet");
  run("env");
  terminal("redis");
  eq([up(), up()], ["whoami", "pwd"], "redis's commands, without web's");
  terminal("web");
  eq(up(), "env", "web's command");
});
report(results);
