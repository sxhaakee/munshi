#!/usr/bin/env python3
"""Generate the Hindi voiceover with Sarvam Bulbul v3, one line per call, and a word timeline.

  python3 vo.py            -> out/vo.wav + out/timeline.json

Sarvam TTS returns no timestamps, so each script line is synthesised separately: line start/end are
exact, and words inside a line are spread by character count (good enough for kinetic type and cuts).
Existing line files are reused; delete out/lines/NN.wav to regenerate one.
"""
import base64
import json
import pathlib
import subprocess
import urllib.request

HERE = pathlib.Path(__file__).parent
OUT = HERE / "out"
LINES_DIR = OUT / "lines"
SPEAKER, MODEL, PACE, SR = "vijay", "bulbul:v3", 1.0, 44100
GAP = 0.28  # seconds of air between lines

# id, Hindi text (what Sarvam reads), English caption
LINES = [
    ("hook", "सोचिए, अगर आपकी लाल बही आपसे बात करने लगे?",
     "Imagine your red ledger started talking to you."),
    ("pain", "हर महीने वही कहानी — एक्सेल की बीस शीटें, और एक सीधा-सा सवाल: इस हफ़्ते सबसे ज़्यादा क्या बिका? जवाब ढूँढते-ढूँढते शाम हो जाती है।",
     "Every month, the same story: twenty Excel sheets and one simple question, what sold the most this week? By the time you find out, it's evening."),
    ("meet", "तो मिलिए, मुंशी जी से। अपनी शीट अपलोड कीजिए, और हिंदी, इंग्लिश, या दोनों मिलाकर, बस पूछ लीजिए।",
     "So, meet Munshi ji. Upload your sheet, and just ask, in Hindi, English, or a mix of both."),
    ("answer", "पूछा — सबसे ज़्यादा बिक्री किस शहर में हुई? जवाब आया — बैंगलोर, तीन लाख चौबीस हज़ार। चार्ट भी, और पूरा हिसाब भी।",
     "You ask: which city had the most sales? The answer: Bengaluru, ₹3.24 lakh. With the chart, and the full working."),
    ("trust", "और हाँ, फ़िक्र की कोई बात नहीं। मुंशी जी सिर्फ़ पढ़ते हैं, कुछ बदलते नहीं। ग्राहकों का फ़ोन, ईमेल, आधार — ये सब एआई से छुपा रहता है।",
     "And no need to worry. Munshi ji only reads, never changes a thing. Your customers' phone numbers, emails, Aadhaar: all of it stays hidden from the AI."),
    ("cta", "पचास सवाल, बिल्कुल मुफ़्त। ... मुंशी। हिसाब-किताब, बिना सर-दर्द।",
     "Fifty questions, completely free. Munshi: hisaab-kitaab, bina sar-dard."),
]


def key() -> str:
    for line in (HERE / ".env").read_text().splitlines():
        if line.startswith("SARVAM_API_KEY="):
            return line.split("=", 1)[1].strip()
    raise SystemExit("SARVAM_API_KEY missing from video/promo/.env")


def synth(text: str, path: pathlib.Path) -> None:
    body = {"text": text, "target_language_code": "hi-IN", "speaker": SPEAKER, "model": MODEL,
            "pace": PACE, "speech_sample_rate": SR}
    req = urllib.request.Request("https://api.sarvam.ai/text-to-speech", data=json.dumps(body).encode(),
                                 headers={"api-subscription-key": key(), "Content-Type": "application/json"},
                                 method="POST")
    audio = json.load(urllib.request.urlopen(req, timeout=120))["audios"][0]
    path.write_bytes(base64.b64decode(audio))


def duration(path: pathlib.Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def trim(src: pathlib.Path, dst: pathlib.Path) -> None:
    """Trim leading/trailing silence so line timings are tight."""
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,"
                    "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse",
                    "-ar", str(SR), "-ac", "1", str(dst)], check=True)


def main() -> None:
    LINES_DIR.mkdir(parents=True, exist_ok=True)
    t, words, lines, parts = 0.35, [], [], []
    silence = OUT / "gap.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono",
                    "-t", str(GAP), str(silence)], check=True)
    lead = OUT / "lead.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono",
                    "-t", "0.35", str(lead)], check=True)
    parts.append(lead)
    for i, (lid, hi, en) in enumerate(LINES):
        raw, clean = LINES_DIR / f"{i:02d}_raw.wav", LINES_DIR / f"{i:02d}.wav"
        if not raw.exists():
            synth(hi, raw)
            print("synth", lid)
        trim(raw, clean)
        d = duration(clean)
        toks = hi.replace("—", " ").split()
        total = sum(len(w) for w in toks)
        acc = t
        for w in toks:
            wd = d * len(w) / total
            words.append({"w": w, "line": lid, "start": round(acc, 3), "end": round(acc + wd, 3)})
            acc += wd
        lines.append({"id": lid, "hi": hi, "en": en, "start": round(t, 3), "end": round(t + d, 3)})
        parts += [clean, silence]
        t += d + GAP
    lst = OUT / "concat.txt"
    lst.write_text("".join(f"file '{p.resolve()}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst),
                    "-ar", str(SR), "-ac", "1", str(OUT / "vo.wav")], check=True)
    total = duration(OUT / "vo.wav")
    (OUT / "timeline.json").write_text(json.dumps({"duration": round(total, 3), "lines": lines, "words": words},
                                                  ensure_ascii=False, indent=1))
    for ln in lines:
        print(f"{ln['id']:<7} {ln['start']:6.2f} – {ln['end']:6.2f}")
    print(f"total {total:.2f}s")


if __name__ == "__main__":
    main()
