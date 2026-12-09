import json
import os
import sys
import warnings

warnings.filterwarnings("ignore")
os.environ["PYTHONIOENCODING"] = "utf-8"
os.environ["PYTHONUTF8"] = "1"

for _stream in (sys.stdin, sys.stdout, sys.stderr):
    if hasattr(_stream, "reconfigure"):
        try:
            _stream.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass

# Keep raw binary stdout strictly reserved for JSON-RPC responses
_REAL_STDOUT_BUF = getattr(sys.stdout, "buffer", None)
_REAL_STDOUT = sys.stdout
sys.stdout = sys.stderr

_TTS = None


def _get_tts():
    global _TTS
    if _TTS is None:
        from vieneu import Vieneu
        _TTS = Vieneu()
    return _TTS


def _clean_utf8(val):
    return str(val or "").encode("utf-8", errors="ignore").decode("utf-8").strip()


def _blend_voice(tts, ref_wav, preset_name, alpha):
    """Mix the user's timbre (alpha) with a narrator's timbre, keeping the narrator's prosody codes."""
    import numpy as np

    u_emb, _ = tts.encode_reference(ref_wav)
    preset = tts.get_preset_voice(preset_name)
    p_emb = np.asarray(preset["speaker_emb"])
    u = np.asarray(u_emb, dtype=np.float32)
    p = p_emb.astype(np.float32).reshape(u.shape)
    un, pn = np.linalg.norm(u) + 1e-9, np.linalg.norm(p) + 1e-9
    a = float(min(1.0, max(0.0, alpha)))
    mix = a * (u / un) + (1.0 - a) * (p / pn)
    mix = mix / (np.linalg.norm(mix) + 1e-9) * (a * un + (1.0 - a) * pn)
    return {"speaker_emb": mix.astype(np.asarray(u_emb).dtype), "codes": preset.get("codes")}


def _reply(obj):
    payload = json.dumps(obj, ensure_ascii=True) + "\n"
    if _REAL_STDOUT_BUF is not None:
        _REAL_STDOUT_BUF.write(payload.encode("ascii"))
        _REAL_STDOUT_BUF.flush()
    else:
        _REAL_STDOUT.write(payload)
        _REAL_STDOUT.flush()


def _iter_stdin_lines():
    buf = getattr(sys.stdin, "buffer", None)
    if buf is not None:
        while True:
            raw_bytes = buf.readline()
            if not raw_bytes:
                break
            yield raw_bytes.decode("utf-8", errors="replace")
    else:
        for line in sys.stdin:
            yield line


def main():
    import soundfile as sf

    for raw in _iter_stdin_lines():
        line = raw.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
            cmd = req.get("cmd", "synth")
            if cmd == "ping":
                _get_tts()
                _reply({"ok": True, "ready": True})
                continue

            if cmd != "synth":
                _reply({"ok": False, "error": f"Unknown cmd: {cmd}"})
                continue

            text = _clean_utf8(req.get("text"))
            out_wav = _clean_utf8(req.get("out_wav"))
            ref_wav = _clean_utf8(req.get("ref_wav"))
            voice = _clean_utf8(req.get("voice") or "Thiền Tâm Đức")
            use_ref_codes = bool(req.get("use_ref_codes", False))
            temperature = float(req.get("temperature", 0.88))

            if not text or not out_wav:
                _reply({"ok": False, "error": "Missing text or out_wav"})
                continue

            tts = _get_tts()
            blend_alpha = req.get("blend_alpha")
            if blend_alpha is not None and ref_wav and os.path.exists(ref_wav):
                wav = tts.infer(
                    text,
                    voice=_blend_voice(tts, ref_wav, voice, float(blend_alpha)),
                    temperature=temperature,
                    top_k=25,
                    top_p=0.95,
                    repetition_penalty=1.2,
                )
            elif ref_wav and os.path.exists(ref_wav):
                wav = tts.infer(
                    text,
                    ref_audio=ref_wav,
                    denoise=True,
                    use_ref_codes=use_ref_codes,
                    temperature=temperature,
                    top_k=25,
                    top_p=0.95,
                    repetition_penalty=1.2,
                )
            else:
                wav = tts.infer(
                    text,
                    voice=voice,
                    temperature=temperature,
                    top_k=25,
                    top_p=0.95,
                    repetition_penalty=1.2,
                )

            os.makedirs(os.path.dirname(os.path.abspath(out_wav)), exist_ok=True)
            sf.write(out_wav, wav, int(tts.sample_rate), subtype="PCM_16")
            dur = round(len(wav) / float(tts.sample_rate), 3)
            _reply({"ok": True, "sample_rate": int(tts.sample_rate), "duration": dur})
        except Exception as exc:
            _reply({"ok": False, "error": _clean_utf8(exc)})


if __name__ == "__main__":
    main()
