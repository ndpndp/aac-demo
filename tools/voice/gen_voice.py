"""Tạo giọng đọc có sẵn cho app bằng VieNeu-TTS (giọng Mỹ Duyên).

1. node tools/voice/phrases.mjs > tools/voice/phrases.json      (liệt kê câu cần đọc)
2. uv run --directory <thư mục VieNeu-TTS> python tools/voice/gen_voice.py <thư mục app>
   → audio/vi/*.mp3 và audio/vi/index.json. Câu đã có file thì bỏ qua, chỉ tạo câu mới.
"""
import hashlib, json, os, subprocess, sys, time
sys.stdout.reconfigure(encoding='utf-8', errors='replace')

APP = sys.argv[1]
VOICE = sys.argv[2] if len(sys.argv) > 2 else 'Mỹ Duyên'
OUT = os.path.join(APP, 'audio', 'vi')
os.makedirs(OUT, exist_ok=True)
phrases = json.load(open(os.path.join(APP, 'tools', 'voice', 'phrases.json'), encoding='utf-8'))
idx_path = os.path.join(OUT, 'index.json')
index = json.load(open(idx_path, encoding='utf-8')) if os.path.exists(idx_path) else {}

# Cắt khoảng lặng đầu/cuối rồi chừa một chút, để ghép nhiều đoạn nghe liền mạch
TRIM = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,'
        'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,apad=pad_dur=0.05')

todo = [p for p in phrases if not (p['key'] in index and os.path.exists(os.path.join(OUT, index[p['key']])))]
print(f'{len(phrases)} câu, cần tạo {len(todo)}')
if todo:
    from vieneu import Vieneu
    tts = Vieneu()
    t0 = time.time()
    for i, p in enumerate(todo, 1):
        name = hashlib.sha1(p['key'].encode('utf-8')).hexdigest()[:10] + '.mp3'
        wav = os.path.join(OUT, '_tmp.wav')
        tts.save(tts.infer(p['text'], voice=VOICE), wav)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', TRIM, '-ac', '1', '-ar', '24000', '-b:a', '40k',
                        os.path.join(OUT, name)], check=True)
        os.remove(wav)
        index[p['key']] = name
        if i % 25 == 0 or i == len(todo):
            json.dump(index, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
            print(f'  {i}/{len(todo)}  ({time.time() - t0:.0f}s)')
# Bỏ file của câu không còn dùng
keys = {p['key'] for p in phrases}
for k in [k for k in index if k not in keys]:
    f = os.path.join(OUT, index.pop(k))
    if os.path.exists(f): os.remove(f)
json.dump(index, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
print(f'Xong: {len(index)} file, tổng {size / 1024 / 1024:.1f} MB')
