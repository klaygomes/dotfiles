import json, re, subprocess, sys, difflib
from pathlib import Path
prose = Path(sys.argv[1]).read_text()
out = Path(sys.argv[2]); out.mkdir(exist_ok=True)
secs = re.split(r"^## ", prose, flags=re.M)[1:]
report = []
norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
for k, s in enumerate(secs):
    title, body = s.split("\n", 1)
    body = re.sub(r"```.*?```", "", body, flags=re.S)
    body = re.sub(r"\\\[.*?\\\]", "", body, flags=re.S)
    lines = [l for l in body.splitlines() if l.strip() and not l.startswith(("|", "[[")) and "\\(" not in l]
    text = " ".join(l.lstrip("-0123456789. ") for l in lines).replace("**", "").replace("*", "")
    if not text.strip():
        continue
    r = json.loads(subprocess.run(["agent-voice", "speak", text, "--out", str(out / f"{k:02d}.wav"), "--words"], capture_output=True, text=True).stdout)
    heard = [w["word"] for w in r["words"]]
    a, b = [norm(w) for w in text.split()], [norm(w) for w in heard]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    mis = [(" ".join(a[i1:i2]), " ".join(b[j1:j2])) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal"]
    gaps = [(heard[i - 1], round(r["words"][i]["start"] - r["words"][i - 1]["end"], 2)) for i in range(1, len(heard))
            if r["words"][i]["start"] - r["words"][i - 1]["end"] > 0.6 and not heard[i - 1].endswith((".", "?", "!", ":"))]
    long = [x for x in re.split(r"(?<=[.?!])\s+", text) if len(x.split()) > 30]
    rec = {"section": title, "seconds": r["duration"], "wpm": round(len(heard) / r["duration"] * 60), "misheard": mis, "gaps": gaps, "long": long}
    report.append(rec)
    print(f"## {title}  {r['duration']}s  {rec['wpm']} wpm", flush=True)
    for m in mis: print("   heard:", m)
    for g in gaps: print("   gap:", g)
    for l in long: print("   long:", l)
(out / "report.json").write_text(json.dumps(report, indent=1))
