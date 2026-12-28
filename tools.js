/*
 * Infinity Gauntlet - Zero-Day Labs
 * Copyright (c) 2026 Digonto Roy Topu, Jihad Hasan, and Mahfuz Sarker Mahi
 * All Rights Reserved. Unauthorized use, copying, or distribution is prohibited.
 */
// Tools page. Kept in one function so its names never clash with script.js.
(() => {
  const TOOLS = {
    safe_http_checks: {
      title: "Safe HTTP Checks", kind: "Baseline",
      about: "Looks for missing security headers, weak cookies and open folders. It only reads pages.",
      needs: "This tool needs JDK 17 or newer.",
      options: [{ name: "timeout", label: "Timeout (seconds)", value: "5", type: "number" }]
    },
    fuzz_anomaly: {
      title: "Fuzz Anomaly", kind: "Zero-day",
      about: "Sends unusual but harmless input to one parameter and flags strange replies for you to check by hand.",
      needs: "This tool needs the Python package requests. Close the server and run start.bat again.",
      options: [
        { name: "path", label: "Page path", value: "/search" },
        { name: "param", label: "Parameter", value: "q" },
        { name: "timeout", label: "Timeout (seconds)", value: "8", type: "number" }
      ]
    },
    nmap: {
      title: "Nmap", kind: "Recon",
      about: "Finds open ports and the services behind them.",
      needs: "Install Nmap from nmap.org, then restart the server.",
      options: [{ name: "top_ports", label: "Number of common ports", value: "50", type: "number" }]
    },
    httpx: {
      title: "httpx", kind: "Recon",
      about: "Checks that a web host is live and identifies its technology.",
      needs: "Install httpx from ProjectDiscovery and add it to PATH, then restart the server.",
      options: []
    },
    subfinder: {
      title: "Subfinder", kind: "Recon",
      about: "Looks up known subdomains of a domain.",
      needs: "Install subfinder from ProjectDiscovery and add it to PATH, then restart the server.",
      options: []
    },
    ffuf: {
      title: "ffuf", kind: "Content discovery",
      about: "Tries a short list of common paths and reports the ones that exist.",
      needs: "Install ffuf and add it to PATH, then restart the server.",
      options: []
    },
    nuclei: {
      title: "Nuclei", kind: "Scanning",
      about: "Compares the target with a large set of known vulnerability templates. This can be slow.",
      needs: "Install nuclei from ProjectDiscovery and add it to PATH, then restart the server.",
      options: [{ name: "minutes", label: "Stop after (minutes)", value: "30", type: "number" }]
    },
    owasp_zap: {
      title: "OWASP ZAP", kind: "Scanning",
      about: "Crawls the site with a running ZAP and collects its alerts.",
      needs: "Start OWASP ZAP on port 8090 and set ZAP_API_KEY to its key, then restart the server.",
      options: [
        { name: "minutes", label: "Limit per step (minutes)", value: "30", type: "number" },
        { name: "active", label: "Active scan: sends real attack tests that can change data", type: "checkbox" }
      ]
    },
    amass: {
      title: "Amass", kind: "Recon",
      about: "Enumerates subdomains of a domain (OWASP Amass) to widen the attack surface.",
      needs: "Install amass and add it to PATH, then restart the server.",
      options: [{ name: "minutes", label: "Stop after (minutes)", value: "1", type: "number" }]
    },
    gau: {
      title: "gau", kind: "Recon",
      about: "Pulls known URLs for a host from public archives (Wayback, Common Crawl) to find forgotten endpoints.",
      needs: "Install gau and add it to PATH, then restart the server.",
      options: []
    },
    gobuster: {
      title: "gobuster", kind: "Content discovery",
      about: "Brute-forces directories and files from a wordlist and reports the ones that exist.",
      needs: "Install gobuster and add it to PATH, then restart the server.",
      options: []
    },
    dirsearch: {
      title: "dirsearch", kind: "Content discovery",
      about: "Scans for hidden paths with its own matching logic — an alternative to ffuf and gobuster.",
      needs: "Install dirsearch (pip) into the tools environment, then restart the server.",
      options: []
    },
    arjun: {
      title: "Arjun", kind: "Content discovery",
      about: "Discovers hidden HTTP parameters an endpoint accepts but does not show.",
      needs: "Install arjun (pip) into the tools environment, then restart the server.",
      options: []
    },
    dalfox: {
      title: "dalfox", kind: "Scanning",
      about: "Finds and verifies cross-site scripting (XSS). Active: it sends test payloads.",
      needs: "Install dalfox and add it to PATH, then restart the server.",
      options: []
    },
    sqlmap: {
      title: "sqlmap", kind: "Scanning",
      about: "Detects SQL injection in a URL's parameters. Active: it sends crafted requests. Point it at a URL with a parameter, e.g. ...?id=1.",
      needs: "sqlmap is bundled in tools/sqlmap. If this shows 'Needs setup', restart the server.",
      options: []
    },
    commix: {
      title: "commix", kind: "Scanning",
      about: "Detects OS command injection in a URL's parameters. Active: it sends crafted inputs.",
      needs: "commix is bundled in tools/commix. If this shows 'Needs setup', restart the server.",
      options: []
    },
    tls_audit: {
      title: "TLS Audit", kind: "Scanning",
      about: "Grades the target's HTTPS configuration (protocols and ciphers) using nmap, and flags weak settings.",
      needs: "Uses the bundled nmap. If this shows 'Needs setup', restart the server.",
      options: [{ name: "port", label: "HTTPS port", value: "443", type: "number" }]
    },
    nikto: {
      title: "Nikto", kind: "Scanning",
      about: "Scans a web server for dangerous files, outdated components and misconfigurations.",
      needs: "Install Perl (Strawberry Perl), then restart the server. Nikto source is bundled in tools/nikto.",
      options: []
    },
    wpscan: {
      title: "WPScan", kind: "Scanning",
      about: "Scans a WordPress site for version, plugin, theme and known-vulnerability issues.",
      needs: "Install Ruby, then run 'gem install wpscan' and restart the server.",
      options: []
    }
  };

  const $ = id => document.getElementById(id);
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;      // textContent keeps scanned pages from adding HTML here
    return el;
  };

  let current = null;
  let running = false;
  let activeKey = null;    // the single-use key submitted on this page
  const ready = {};

  function updateButton() {
    const rb = $("runButton");
    rb.disabled = running || !ready[current] || !activeKey;
    rb.textContent = running ? "Running…" : !activeKey ? "Locked — submit a key" : "Run tool";
  }

  function setLock() {
    $("lockState").textContent = activeKey
      ? "Unlocked - one test ready. The key is used up after you run."
      : "Locked - ask the admin for a key, then submit it here.";
    $("lockState").className = "access-state" + (activeKey ? " ok" : "");
    updateButton();
  }

  function submitKey() {
    const k = $("keyIn").value.trim();   // keys are case-sensitive, do not alter them
    if (!k) return;
    activeKey = k;
    setLock();
  }

  function choose(name, scroll) {
    const tool = TOOLS[name];
    current = name;
    document.querySelectorAll(".tool-card").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.tool === name)));
    $("toolTitle").textContent = tool.title;
    $("toolAbout").textContent = tool.about;
    $("toolNeeds").textContent = tool.needs;
    $("toolNeeds").hidden = ready[name];
    $("toolOptions").replaceChildren(...tool.options.map(option => {
      const check = option.type === "checkbox";
      const label = make("label", check ? "tools-check" : "");
      const input = make("input");
      input.name = option.name;
      input.type = option.type || "text";
      if (check) {
        label.append(input, make("span", "", option.label));
      } else {
        input.value = option.value;
        input.required = true;
        if (option.type === "number") { input.min = 1; input.max = 1000; }
        label.append(option.label, input);
      }
      return label;
    }));
    $("runArea").hidden = false;
    updateButton();
    if (scroll) $("runArea").scrollIntoView();
  }

  // Category order for the Tools catalog. Each tool's "kind" places it in a section.
  const CATEGORIES = ["Recon", "Content discovery", "Scanning", "Baseline", "Zero-day"];

  function makeCard(name) {
    const card = make("button", "highlight-card tool-card");
    card.type = "button";
    card.dataset.tool = name;
    const stateTxt = document.body.classList.contains("no-server")
      ? "Run locally" : (ready[name] ? "Ready" : "Needs setup");
    card.append(make("h3", "", TOOLS[name].title), make("p", "", TOOLS[name].about),
      make("span", ready[name] ? "tool-state ready" : "tool-state", stateTxt));
    card.addEventListener("click", () => choose(name, true));
    return card;
  }

  function showCards(rows) {
    rows.forEach(row => { ready[row.name] = row.ready; });
    const container = $("toolSections");
    container.replaceChildren();
    let first = null;
    CATEGORIES.forEach(cat => {
      const names = Object.keys(TOOLS).filter(n => TOOLS[n].kind === cat)
        .sort((a, b) => Number(ready[b] || 0) - Number(ready[a] || 0));
      if (!names.length) return;
      if (!first) first = names[0];
      const section = make("section", "tool-cat");
      section.append(make("h2", "tool-cat-head", cat));
      const grid = make("div", "highlight-grid tools-grid");
      grid.append(...names.map(makeCard));
      section.append(grid);
      container.append(section);
    });
    $("pageMessage").hidden = true;
    if (first) choose(first, false);
  }

  function findingRow(level, title, place, text, evidence) {
    const row = make("article", "finding");
    const body = make("div");
    body.append(make("h3", "", title), make("p", "", text), make("code", "", place));
    if (evidence) {
      const details = make("details");
      details.append(make("summary", "", "Evidence"), make("pre", "", evidence));
      body.append(details);
    }
    row.append(make("span", "severity " + level.toLowerCase(), level), body);
    return row;
  }

  function showResult(data) {
    const box = $("result");
    if (data.error) {
      box.replaceChildren(make("h3", "", "The tool did not run"), make("p", "", data.message));
      return;
    }
    const order = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO"];
    const findings = [...data.findings].sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity));
    const total = findings.length + data.candidates.length;
    box.replaceChildren(make("h3", "", total === 0 ? "Finished. Nothing was reported." : `Finished. ${total} result${total === 1 ? "" : "s"}.`));
    if (data.notes) box.append(make("p", "", data.notes));
    findings.forEach(f => box.append(findingRow(f.severity, f.title, f.endpoint, f.description,
      [f.evidence_request, f.evidence_response].filter(Boolean).join("\n"))));
    data.candidates.forEach(c => box.append(findingRow("Candidate", c.title, c.endpoint, `${c.reason} Confidence: ${c.confidence}%.`)));
  }

  $("scanForm").addEventListener("submit", async event => {
    event.preventDefault();
    if (running) return;
    if (!activeKey) { showResult({ error: "locked", message: "Submit a key first. Ask the admin for one." }); return; }
    const params = {};
    $("toolOptions").querySelectorAll("input").forEach(i => {
      if (i.type !== "checkbox") params[i.name] = i.value.trim();
      else if (i.checked) params[i.name] = "true";
    });
    const usedKey = activeKey;
    running = true;
    updateButton();
    $("output").hidden = false;
    $("outputPath").textContent = "~/infinity-gauntlet/tools/" + current;
    $("result").replaceChildren(make("p", "", `Running ${TOOLS[current].title}. Keep this page open.`));
    let data;
    try {
      const reply = await fetch("api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool: current, target: $("target").value.trim(), params, authorized: $("authorized").checked, key: usedKey })
      });
      data = await reply.json();
    } catch (e) {
      data = { error: "offline", message: "The server did not answer. Start it again with start.bat." };
    }
    showResult(data);
    running = false;
    // A key is single-use: clear it once the test actually ran (not when it never reached the server).
    if (data.error !== "busy" && data.error !== "offline") { activeKey = null; $("keyIn").value = ""; }
    setLock();
  });

  if (location.protocol === "file:") {
    $("pageMessage").textContent = "The tools need the local server. Open start.bat in the website folder, then use the page it opens.";
    return;
  }
  // Key lock: a key is minted on the Login & Key page and submitted here.
  $("unlockBtn").addEventListener("click", submitKey);
  $("keyIn").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); submitKey(); } });
  setLock();

  $("target").value = location.origin;
  fetch("api/tools").then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(showCards)
    .catch(() => {
      // No backend (e.g. hosted on GitHub Pages): show the tool catalog read-only.
      document.body.classList.add("no-server");
      showCards(Object.keys(TOOLS).map(name => ({ name, ready: false })));
      const msg = $("pageMessage");
      msg.innerHTML = "Static preview - browse the tool catalog below. To actually run a scan, download the project and start the local engine with <code>start.bat</code>.";
      msg.hidden = false;
    });
})();
