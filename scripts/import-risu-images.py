#!/usr/bin/env python3
"""Read image data only. Never import or execute a card's prompts, scripts or HTML."""
import argparse,collections,hashlib,json,re,struct,zipfile,shutil
from pathlib import Path

def digest(path):
 h=hashlib.sha256()
 with path.open('rb') as f:
  for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
 return h.hexdigest()
def save(path,data):
 path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def size(b):
 if b[:8]==b'\x89PNG\r\n\x1a\n':return 'png',*struct.unpack('>II',b[16:24])
 if b[:4]==b'RIFF' and b[8:12]==b'WEBP':
  off=12
  while off+8<=len(b):
   k=b[off:off+4];n=struct.unpack('<I',b[off+4:off+8])[0];p=off+8
   if p+n>len(b):raise ValueError('truncated WebP')
   if k==b'VP8X':return 'webp',1+int.from_bytes(b[p+4:p+7],'little'),1+int.from_bytes(b[p+7:p+10],'little')
   if k==b'VP8 ':return 'webp',int.from_bytes(b[p+6:p+8],'little')&16383,int.from_bytes(b[p+8:p+10],'little')&16383
   if k==b'VP8L':
    v=int.from_bytes(b[p+1:p+5],'little');return 'webp',(v&16383)+1,((v>>14)&16383)+1
   off=p+n+(n%2)
 if b[4:8]==b'ftyp' and b'avif' in b[8:40]:
  p=b.find(b'ispe');assert p>=4 and p+16<=len(b),'missing AVIF ispe';return 'avif',*struct.unpack('>II',b[p+8:p+16])
 raise ValueError('unsupported image')
states={'Normal':'平常','Angry':'怒氣','Flustered':'困惑','Happy':'微笑','Mocking':'冷笑','Sad':'愁色','meditation':'靜坐','Confused':'疑惑','Contempt':'輕蔑','Despair':'失意','Excited':'振奮','Fear':'警戒','Furious':'震怒','Joyful':'喜悅','Laugh':'笑聲','Love':'柔情','Shy':'羞澀','Sobbing':'悲泣','combat':'對峙'}
# Explicit variants are catalogued by hash only and are never copied into game assets.
sexual=re.compile(r'(?:sex|fellatio|cunnilingus|cum|penetration|climax|ejaculation|fingering|handjob|footjob|paizuri|masturb|pussy|anal|irrumatio|mating|amazon position|cowgirl|doggystyle|face sitting|rim job|sixty.nine|suspended congress|upright straddle|standing split|armpit|licking foot|smelling feet|thigh sex|nipple|breasts.?groped|breastsucking|breasts_caress|buttjob|petplay)',re.I)
ambiguous=re.compile(r'(?:nude|pregnant|breastfeeding|pantyshot|panties|undressing|oil massage|wakamezake|spanking|spread_ass|kiss)',re.I)
def classify(key,source,kind=''):
 if source=='dlc':
  if key.startswith('PL_'):return 'place',key.removeprefix('PL_').replace('_destroyed','').replace('_night',''),'夜景' if '_night' in key else '日景',None
  if key.startswith('IT_'):return 'item',key.removeprefix('IT_').removesuffix('_broken'),'損傷' if key.endswith('_broken') else '原形',None
  if key.startswith('FX_'):return 'technique',key,'墨勢',None
  if key=='wuxia_map':return 'place','wuxia_map','輿圖',None
  if '.' in key:
   subject,variant=key.split('.',1)
   return 'person',subject,variant,'EXPLICIT_SEXUAL_VARIANT' if sexual.search(variant) else 'CONTEXT_REVIEW_REQUIRED'
  for variant,title in states.items():
   if key.endswith('_'+variant):return 'person',key[:-(len(variant)+1)],title,None
  return 'person',key,'肖像','UNKNOWN_CONTEXT'
 if sexual.search(key):return 'person',key,'','EXPLICIT_SEXUAL_VARIANT'
 if ambiguous.search(key):return 'person',key,'','CONTEXT_REVIEW_REQUIRED'
 if any(x in key for x in ['Interior','Exterior','Forest','Mountain','Street','Alley','Cliff','Path','Village','Cell','Room','Ground','Trail','shore']):return 'place',key,'風景',None
 return 'person',key,'肖像',None

def main():
 p=argparse.ArgumentParser();p.add_argument('--risum',type=Path,required=True);p.add_argument('--charx',type=Path,required=True);p.add_argument('--rpack-map',type=Path,required=True);p.add_argument('--retired-dir',type=Path);args=p.parse_args()
 table=args.rpack_map.read_bytes();assert len(table)==512;table=table[256:]
 expected={'dlc':'3f43495016152f39eba1aa85376938e2a2277176b7048aa7df09c68ff0ca9c58','card':'15991736ec7bb9958cbc25767ab51b2f69d5ec17763b983073fb33ce12a2bc66'}
 assert digest(args.risum)==expected['dlc'] and digest(args.charx)==expected['card'],'Source changed; review a new source revision'
 decisions=json.loads(Path('artwork/packs/risu/review-overrides.json').read_text())['decisions']
 previous=json.loads(Path('src/data/folio_pages.json').read_text()) if Path('src/data/folio_pages.json').exists() else []
 retired=json.loads(Path('src/data/folio_retired.json').read_text()) if Path('src/data/folio_retired.json').exists() else []
 rows=[];pages=[];by_hash={};root=Path('public/art/folio');root.mkdir(parents=True,exist_ok=True)
 def receive(source,ordinal,key,declared,b,kind=''):
  category,subject,variant,reason=classify(key,source,kind);decision=decisions.get(source+'_'+str(ordinal).zfill(5))
  if decision:
   if decision['allow']:
    category=decision['category'];variant=decision['variant'];reason=None
    if source=='card':subject=key.removesuffix('_pregnant')
   else:reason=decision['reason']
  h=hashlib.sha256(b).hexdigest();identity=source+'_'+str(ordinal).zfill(5)
  row={'id':identity,'source':source,'sourceKey':key,'sha256':h,'bytes':len(b),'category':category,'subject':subject,'variant':variant,'status':'NOT_IMPORTED' if reason else 'IMPLEMENTED_FOLIO','reason':reason}
  if not reason:
   ext,w,height=size(b);assert w>0 and height>0;path='/art/folio/'+h+'.'+ext;dest=Path('public'+path)
   if dest.exists():assert hashlib.sha256(dest.read_bytes()).hexdigest()==h
   else:
    with dest.open('xb') as f:f.write(b)
   row.update(path=path,format=ext,width=w,height=height,declaredFormat=declared)
   pages.append({'id':identity,'path':path,'category':category,'subject':source+':'+subject,'variant':variant,'sourceKey':key})
   by_hash.setdefault(h,[]).append(identity)
  if decision:row['reviewBasis']=decision['basis']
  rows.append(row)
 with args.risum.open('rb') as f:
  assert f.read(2)==bytes([111,0]);n=struct.unpack('<I',f.read(4))[0];assert n<20_000_000
  module=json.loads(f.read(n).translate(table))['module']
  for i,a in enumerate(module['assets']):
   assert f.read(1)==b'\1';n=struct.unpack('<I',f.read(4))[0];assert n<10_000_000;receive('dlc',i,a[0],a[2],f.read(n).translate(table))
  assert f.read(1)==b'\0' and f.tell()==args.risum.stat().st_size
 with zipfile.ZipFile(args.charx) as z:
  card=json.loads(z.read('card.json'))['data']
  for i,a in enumerate(card['assets']):
   uri=a['uri'];assert uri.startswith('embeded://');name=uri[len('embeded://'):];assert not name.startswith('/') and '..' not in name.split('/');info=z.getinfo(name);assert info.file_size<10_000_000
   receive('card',i,a['name'],a['ext'],z.read(info),a.get('type',''))
 active={p['id'] for p in pages};paths={p['path'] for p in pages};retired={r['id']:r for r in retired}
 for old in previous:
  if old['id'] in active:continue
  retired[old['id']]={k:old[k] for k in ['id','subject','category']}
  file=Path('public'+old['path'])
  if old['path'] not in paths and file.exists():
   assert args.retired_dir,'Choose a private retired-dir for generated outputs that are no longer eligible'
   assert file.name.split('.')[0]==digest(file),'Refusing to move a changed generated image'
   args.retired_dir.mkdir(parents=True,exist_ok=True);dest=args.retired_dir/file.name
   if dest.exists():assert digest(dest)==digest(file);file.unlink()
   else:shutil.move(str(file),str(dest))
 retired=[r for k,r in retired.items() if k not in active]
 audit={'version':1,'retiredEntries':retired,'sources':expected,'count':len(rows),'eligible':len(pages),'notImported':dict(collections.Counter(r['reason'] for r in rows if r['reason'])),'categories':dict(collections.Counter(r['category'] for r in rows if not r['reason'])),'bytes':sum(r['bytes'] for r in rows if not r['reason']),'uniqueImages':len(by_hash),'crossReferenceDuplicates':[ids for ids in by_hash.values() if len(ids)>1],'rows':rows}
 # One source catalogue owns inventory. The game index is generated from eligible rows only.
 save(Path('artwork/packs/risu/registry.json'),audit)
 save(Path('src/data/folio_pages.json'),pages)
 save(Path('src/data/folio_retired.json'),retired)
 print(json.dumps({k:v for k,v in audit.items() if k not in ['rows','crossReferenceDuplicates','retiredEntries']},ensure_ascii=False))
if __name__=='__main__':main()
