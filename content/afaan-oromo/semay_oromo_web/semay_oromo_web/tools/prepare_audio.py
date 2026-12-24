"""One-time step: original recordings -> clean, consistent audio + data/source/oromo_letters.json.
Needs ffmpeg. Run:  python3 tools/prepare_audio.py
Per file: mono, 44.1 kHz, leading/trailing silence trimmed, loudness matched (mean -18 dB, peak <= -1.5 dB), 8 ms fade-in, 40 ms fade-out, MP3 64 kbps."""
import os,re,json,subprocess,urllib.parse,tempfile
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); src=root+'/data/source/original_audio'
ORDER='a b c ch d dh e f g h i j k l m n ny o p ph q r s sh t u v w x y z'.split()
TARGET_MEAN,PEAK_CAP=-18.0,-1.5
def sh(cmd): return subprocess.run(cmd,capture_output=True,text=True)
def kv(fn):
    out={}
    for line in open(src+'/'+fn,encoding='utf-8'):
        line=line.strip().rstrip('@')
        if '~' in line: k,v=line.split('~',1); out[k.strip().lower()]=v.strip()
    return out
words=kv('Qubee'); eng=kv('QubeeEnglish'); bywd={w.lower():k for k,w in words.items()}
found={'letter':{},'word':{}}
for f in sorted(os.listdir(src)):
    if not f.endswith('.mp3'): continue
    name=urllib.parse.unquote(f)[:-4].strip(); m=re.match(r'^(.*?)\s+(dhiira|durba)$',name,re.I)
    base,voice=m[1].strip().lower(),('male' if m[2].lower()=='dhiira' else 'female')
    if base in ORDER: found['letter'][base]=(f,voice)
    elif base in bywd: found['word'][bywd[base]]=(f,voice)
    else: raise SystemExit('cannot map file: '+f)
miss=[(k,x) for x in ('letter','word') for k in ORDER if k not in found[x]]
if miss: raise SystemExit('missing recordings: %s'%miss)
def stats(p):
    e=sh(['ffmpeg','-hide_banner','-nostats','-i',p,'-af','volumedetect','-f','null','-']).stderr
    return float(re.search(r'mean_volume: (-?[\d.]+)',e)[1]),float(re.search(r'max_volume: (-?[\d.]+)',e)[1])
TRIM='silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05:detection=peak,areverse'
def process(inp,out):
    tmp=tempfile.mktemp(suffix='.wav'); sh(['ffmpeg','-y','-v','error','-i',inp,'-ac','1','-ar','44100','-af',TRIM,tmp])
    mean,mx=stats(tmp); gain=min(TARGET_MEAN-mean,PEAK_CAP-mx)
    dur=float(sh(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',tmp]).stdout)
    r=sh(['ffmpeg','-y','-v','error','-i',tmp,'-af','volume=%.2fdB,afade=t=in:d=0.008,afade=t=out:st=%.3f:d=0.04'%(gain,max(0,dur-0.04)),'-c:a','libmp3lame','-b:a','64k',out]); os.remove(tmp)
    if r.returncode: raise SystemExit(r.stderr)
GROUP=lambda k:'vowel' if k in 'aeiou' else 'digraph' if len(k)==2 else 'consonant'
rows=[]
for i,k in enumerate(ORDER,1):
    for kind,folder in (('letter','letters'),('word','words')):
        process(src+'/'+found[kind][k][0],'%s/assets/audio/oromo/%s/%s.mp3'%(root,folder,k))
    up=k.capitalize(); rows.append(dict(id=k,upper=up,lower=k,type=GROUP(k),order=i,
      letter_audio='assets/audio/oromo/letters/%s.mp3'%k,letter_voice=found['letter'][k][1],
      word=words[k].capitalize() if words[k].islower() else words[k],word_audio='assets/audio/oromo/words/%s.mp3'%k,word_voice=found['word'][k][1],
      word_meaning_en=None,english_alphabet_word=eng.get(k),reviewed=False))
json.dump(rows,open(root+'/data/source/oromo_letters.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
ms=[stats('%s/assets/audio/oromo/%s/%s.mp3'%(root,f,k)) for k in ORDER for f in ('letters','words')]
print('processed %d files | mean volume %.1f to %.1f dB (spread %.1f) | highest peak %.1f dB'%(len(ms),min(m for m,_ in ms),max(m for m,_ in ms),max(m for m,_ in ms)-min(m for m,_ in ms),max(p for _,p in ms)))
