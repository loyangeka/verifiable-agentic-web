// Browser-native SHA-256 audit chain (Web Crypto)
const AuditChain = (() => {
  let chain = [], prev = "0".repeat(64);
  async function sha(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  }
  async function append(step, data) {
    const entry = { i: chain.length, step, ts: new Date().toISOString(), data, prev };
    entry.hash = await sha(JSON.stringify(entry));
    prev = entry.hash; chain.push(entry);
    document.getElementById("log").textContent =
      chain.map(e => `#${e.i} ${e.step} ${e.hash.slice(0,16)}…`).join("\n");
    return entry;
  }
  function exportProof() {
    const blob = new Blob([JSON.stringify({algorithm:"SHA-256",chain}, null, 2)], {type:"application/json"});
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "audit-proof.json"; a.click();
  }
  return { append, exportProof, get chain(){return chain;} };
})();
