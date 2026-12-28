<!--
  Infinity Gauntlet - Zero-Day Labs
  Copyright (c) 2026 Digonto Roy Topu, Jihad Hasan, and Mahfuz Sarker Mahi
  All Rights Reserved. Unauthorized use, copying, or distribution is prohibited.
-->
# PentestOps tools

The **baseline** and **scanning** tools are written in Java. The other tools are in Python.
Both take the same options and print the same JSON.

Test only systems you own or have written permission to test. Every tool refuses hosts outside
the scope and all public addresses.

## Folders

```
java-tools/                                    needs JDK 17+
  run.sh, run.bat                              compile and run
  src/com/pentestops/tools/
    baseline/SafeHttpChecks.java               headers, cookies, robots.txt, folder listing
    scanning/Nuclei.java                       runs nuclei
    scanning/OwaspZap.java                     controls OWASP ZAP
    core/                                      shared classes
    Worker.java                                command line
python-tools/                                  needs Python 3.10+
  pentestops_tools/recon/                      subfinder, nmap, httpx
  pentestops_tools/content_discovery/          ffuf
  pentestops_tools/zero_day/                   fuzz_anomaly
```

## Run the Java tools

On Windows write `run.bat` instead of `./run.sh`.

```
cd java-tools
./run.sh --list
./run.sh --tool safe_http_checks --target http://localhost:3000
./run.sh --tool nuclei --target http://localhost:3000
./run.sh --tool owasp_zap --target http://localhost:3000
```

| Tool | You also need | Options |
| --- | --- | --- |
| safe_http_checks | nothing | `--param timeout=5` |
| nuclei | the nuclei program in PATH | `--param templates=FOLDER`, `--param minutes=30` |
| owasp_zap | ZAP running (see below) | `--param active=true`, `--param minutes=30` |

Without `templates`, nuclei uses its full template set. It downloads that the first time, and the scan can be slow.

Start ZAP with `zap.sh -daemon -port 8090 -config api.key=YOURKEY` (`zap.bat` on Windows), then set
`ZAP_API_KEY` to the same key. Use `ZAP_API_URL` if ZAP runs at another address.
`active=true` sends real attack tests that can change data. Use it only on a practice target.

`--include` and `--exclude` take hosts separated by commas. Without `--include`, only the target's own host is allowed.

## Run the Python tools

```
cd python-tools
python -m pip install -r requirements.txt
python -m pentestops_tools.worker --list
python -m pentestops_tools.worker --tool fuzz_anomaly --target http://localhost:3000
```

## OOP in the Java tools

| Concept | Where |
| --- | --- |
| Interface and default method | `Tool` |
| Abstract class and template method | `AbstractTool.scan()` calls `run()`, then `parse()` |
| Inheritance and overriding | `SafeHttpChecks`, `Nuclei` and `OwaspZap` extend `AbstractTool` |
| Polymorphism | `Worker` uses every tool through `Tool`; each `ToolException` has its own code |
| Encapsulation | `Finding` (private fields); `OwaspZap.Api` hides ZAP's web API |
| Generics | `AbstractTool<R>`: R is the raw output type of each tool |
| Overloading | `ScanContext.param()`, `Http.get()` |
| Enum with behaviour | `SafeHttpChecks.RequiredHeader` |
| Record | `ScanContext`, `Http.Reply` |
| Static nested class, builder | `Finding.Builder` |
| Lambda and functional interface | `OwaspZap.Finished` |
| Custom exceptions | `ToolException` and its three subclasses |
| `equals`, `hashCode`, `toString` | `Finding` |

To add a tool, extend `AbstractTool`, write `run()` and `parse()`, and add one object to the list in `Worker`.
