// Minimal browser runtime: consent gate -> tool fetch -> policy -> audit
const $ = id => document.getElementById(id);
$("saveKey").onclick = () => {
  sessionStorage.setItem("llm", JSON.stringify({
    provider: $("provider").value, endpoint: $("endpoint").value, key: $("apikey").value }));
  AuditChain.append("byok-configured", { provider: $("provider").value });
};
function consent(origin, purpose) {
  return new Promise(resolve => {
    $("consentText").textContent = `Allow contact with ${origin} for: ${purpose}?`;
    $("consent").style.display = "block";
    $("allow").onclick = async () => { $("consent").style.display="none";
      await AuditChain.append("consent-allow", { origin, purpose }); resolve(true); };
    $("deny").onclick = async () => { $("consent").style.display="none";
      await AuditChain.append("consent-deny", { origin, purpose }); resolve(false); };
  });
}
$("run").onclick = async () => {
  await AuditChain.append("user-prompt", { prompt: $("prompt").value });
  const origin = "https://lite-api.jup.ag";
  if (!await consent(origin, "Jupiter Lite quote (SOL->USDC slippage check)")) return;
  try {
    const r = await fetch(origin + "/swap/v1/quote?inputMint=So11111111111111111111111111111111111111112&outputMint=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&amount=1000000000&slippageBps=50");
    const q = await r.json();
    await AuditChain.append("tool-call", { tool: "jupiter-lite", outAmount: q.outAmount });
    const price = Number(q.outAmount) / 1e6;
    const verdict = price > 0 ? "POLICY-OK" : "POLICY-FAIL-CLOSED";
    await AuditChain.append("policy-check", { solUsd: price, verdict });
    await AuditChain.append("output", { verdict, solUsd: price });
  } catch (e) {
    await AuditChain.append("output", { verdict: "FAIL-CLOSED", error: String(e) });
  }
};
$("export").onclick = () => AuditChain.exportProof();
