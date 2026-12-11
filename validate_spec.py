#!/usr/bin/env python3
import json, pathlib, sys
root = pathlib.Path(__file__).parent
checks = []
def chk(name, cond): checks.append((name, bool(cond)))
m = json.loads((root/"agent-manifest.json").read_text())
chk("manifest name", m.get("name"))
chk("manifest networks non-empty", m.get("networks"))
for n in m["networks"]:
    chk(f"network {n['name']} definition exists", (root/n["definition"]).exists())
    net = json.loads((root/n["definition"]).read_text())
    chk(f"network {n['name']} agents>=3", len(net.get("agents",[]))>=3)
chk("runtime file exists", (root/m["runtime"]).exists())
html = (root/"index.html").read_text()
chk("BYOK panel", "sessionStorage" in (root/"js/runtime.js").read_text() and "apikey" in html)
chk("consent gate", "consent" in html and "Allow" in html and "Deny" in html)
chk("WebCrypto SHA-256", "crypto.subtle.digest" in (root/"js/audit.js").read_text())
chk("audit export", "audit-proof.json" in (root/"js/audit.js").read_text())
chk("fail-closed declared", m["consent"]["fail_closed"] is True)
for name, ok in checks: print(("OK  " if ok else "FAIL"), name)
print(f"{sum(ok for _,ok in checks)}/{len(checks)} checks passed")
sys.exit(0 if all(ok for _,ok in checks) else 1)
