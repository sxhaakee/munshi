#!/usr/bin/env python3
"""Mix voiceover + ducked music bed + SFX events, mux with a silent render, master to -14 LUFS.

  python3 mix.py out/promo-4x5-silent.mp4 out/munshi-promo-4x5.mp4

Music: Kevin MacLeod "Inspired" (incompetech.com), CC BY 4.0, credit required in the post.
SFX: synthesised locally with ffmpeg (sfx/*.wav), no third-party licence.
"""
import json
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).parent
MUSIC = pathlib.Path.home() / "Desktop/youtube/assets/music/cc-by/calm/Inspired.mp3"
MASTER = pathlib.Path.home() / "Desktop/youtube/tools/scripts/master_audio.py"


def dur(p: pathlib.Path) -> float:
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                                capture_output=True, text=True, check=True).stdout)


def main(video: str, out: str) -> None:
    video_p, out_p = HERE / video, HERE / out
    D = dur(video_p)
    events = json.loads((HERE / "out/sfx.json").read_text())
    inputs = ["-i", str(HERE / "out/vo.wav"), "-stream_loop", "-1", "-i", str(MUSIC)]
    for e in events:
        inputs += ["-i", str(HERE / "sfx" / f"{e['f']}.wav")]
    parts = [
        # voice: gentle clean-up, presence, consistent level
        "[0:a]highpass=f=80,equalizer=f=3200:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120,"
        f"apad=whole_dur={D},volume=1.0[vo]",
        "[vo]asplit=2[vo1][vokey]",
        # music: trimmed to the film, fades, then ducked under the voice
        f"[1:a]atrim=0:{D},asetpts=PTS-STARTPTS,afade=t=in:d=0.8,afade=t=out:st={D - 3.6}:d=3.6,volume=0.42[mus]",
        "[mus][vokey]sidechaincompress=threshold=0.025:ratio=9:attack=25:release=380:makeup=1[duck]",
    ]
    sfx_labels = []
    for i, e in enumerate(events):
        ms = int(e["t"] * 1000)
        parts.append(f"[{i + 2}:a]adelay={ms}|{ms},volume={0.55 * e['v']:.3f}[s{i}]")
        sfx_labels.append(f"[s{i}]")
    n = 2 + len(sfx_labels)
    parts.append(f"[vo1][duck]{''.join(sfx_labels)}amix=inputs={n}:normalize=0:duration=first,alimiter=limit=0.89[mix]")
    mixed = HERE / "out/mix.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(parts), "-map", "[mix]",
                    "-ar", "48000", "-ac", "2", "-t", f"{D}", str(mixed)], check=True)
    muxed = HERE / "out/_muxed.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(video_p), "-i", str(mixed), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(muxed)], check=True)
    subprocess.run([sys.executable, str(MASTER), str(muxed), str(out_p)], check=True)
    muxed.unlink(missing_ok=True)
    print("wrote", out_p)


if __name__ == "__main__":
    main(*sys.argv[1:3])
