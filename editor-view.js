'use strict';
// 製作頁預覽及離線交件使用同一份剪輯師版面。
function buildEditorPage(data,graphicNames=new Map()){
 const ids=new Set(data.annotations.flatMap(a=>[a.assetId,a.referenceAssetId]).filter(Boolean));
 const episode={title:data.title,sourceName:data.sourceName,shortTitle:data.shortTitle,annotations:data.annotations,redNotes:data.redNotes,rows:data.rows.map(({uid,seq,start,end,text})=>({uid,seq,start,end,text})),assets:(data.assets||[]).filter(a=>ids.has(a.id)).map(({id,name,fileName,dataUrl})=>({id,name,fileName,dataUrl,deliveryName:graphicNames.get(id)}))};
 const payload=JSON.stringify(episode).replace(/</g,'\\u003c');
 return editorHead+'<script type="application/json" id="episode">'+payload+'</script>'+editorBody;
}
const zoomControls='<span class="zoom-controls" role="group" aria-label="顯示大小"><button type="button" data-zoom="-10" aria-label="縮小">−</button><button type="button" data-zoom="reset" aria-label="還原為 100%" title="還原為 100%">100%</button><button type="button" data-zoom="10" aria-label="放大">＋</button></span>';
const editorHead=`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EditCue｜剪輯師版</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#191919;font:16px/1.55 system-ui,"Microsoft JhengHei",sans-serif}header{border-bottom:1px solid #222}header div,main{max-width:920px;margin:auto;padding:16px 22px}header div,.bar,.pair{display:flex;align-items:center;gap:12px;flex-wrap:wrap}header b{margin-right:auto}button,select,.open{font:inherit;color:inherit;border:1px solid #999;background:white;padding:5px 10px;cursor:pointer}.open{background:#171717;color:white;border-color:#171717}button:focus-visible,summary:focus-visible,select:focus-visible,label:focus-within{outline:3px solid #3484b4}input[type=file]{position:absolute;width:1px;height:1px;opacity:0}h1{font-size:clamp(23px,4vw,32px);margin:12px 0}h2{font-size:20px;margin:26px 0 4px;border-bottom:2px solid;padding-bottom:6px}.bar{justify-content:space-between}.progress{font-variant-numeric:tabular-nums}.item{display:grid;grid-template-columns:1fr 36px;gap:8px;border-bottom:1px solid #ccc;padding:16px 0}.info{min-width:0}.tag{padding:1px 7px;font-weight:700;font-size:14px;background:#eee}.cut{background:#d9d9d9}.card,.visual{background:#b8f0d2}.highlight{background:#ffeb00}.textcard{color:#0054c8;background:#e5efff}.short{color:#bd001c;background:#ffe6ea}.meta,summary,small{font-size:14px;color:#555}.meta{font-variant-numeric:tabular-nums}.line{margin:7px 0;white-space:pre-wrap;overflow-wrap:anywhere}.check{border-radius:50%;width:28px;height:28px;padding:0;border:1.5px solid #666;margin:1px auto}.check[aria-pressed=true]{background:#191919;color:white}.item.done .tag{opacity:.7}summary{cursor:pointer;width:fit-content}details{margin-top:6px}.asset{display:flex;align-items:center;gap:10px;margin:8px 0;color:#111}.asset img{width:80px;max-height:54px;object-fit:contain}#message:empty{display:none}#message{color:#973f00}#subtitle{font-weight:700}button[hidden]{display:none}@media(max-width:520px){header div,main{padding:12px}.pair{gap:5px}.item{grid-template-columns:1fr 32px}}
.cut-context{margin:12px 0;display:grid;gap:6px}
.cut-context p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7}
.cut-context .kept,.cut-context .removed{padding:6px 10px}
.cut-context .removed{background:#f0f0f0;border-left:3px solid #8E3030;color:#444}
.cut-context strong,.cue-lines strong{font-size:13px;color:#333}
.cut-context .removed strong{color:#8E3030}
.cut-context del,.phrase-cut del{color:#8E3030;text-decoration-thickness:2px}
.item.podcast-item{padding:10px 0}
.podcast-context{display:grid;gap:3px;margin-top:6px;color:#595959}
.podcast-context p{display:grid;grid-template-columns:3.5rem minmax(0,1fr);gap:8px;margin:0;overflow-wrap:anywhere}
.podcast-context strong{font-size:13px;color:#595959}
.podcast-context .podcast-removed,.podcast-context .podcast-removed strong{color:#8e3030}
.cue-lines{margin:7px 0;display:flex;flex-wrap:wrap;gap:4px 16px;overflow-wrap:anywhere}
.cue-lines strong{margin-inline-end:6px}
.textcard-content{margin:10px 0}
.textcard-caption{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}
.textcard-caption strong{background:#FFEB00;color:#191919;padding:1px 7px;font-size:14px}
.textcard-copy .line{margin:4px 0}
.short-detail{margin:9px 0;padding:7px 10px;border-left:3px solid #bd4962;background:#fff0f3}
.short-detail.is-preview{border-left-color:#97710b;background:#fff6d7}
.short-detail strong{font-size:13px;color:#4a2532}
.short-detail.is-preview strong{color:#614808}
.short-detail .line{margin:2px 0 0;font-weight:650}
.asset{padding:3px 8px 3px 3px;border-color:#ccc;background:#fff;font-size:14px;text-align:left}
.asset:hover{border-color:#191919}
.asset-file{color:#222;font-size:14px;font-weight:750;white-space:nowrap}
#imagePreview{padding:0;max-width:calc(100vw - 28px);max-height:calc(100dvh - 28px);border:1px solid #555;background:#fff;color:#191919}
#imagePreview::backdrop{background:#000B}
.preview-panel{padding:10px}
.preview-controls{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}
.preview-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
#previewName{overflow-wrap:anywhere}
.preview-viewport{width:min(900px,calc(100vw - 52px));max-height:calc(100dvh - 104px);overflow:auto}
#previewImage{display:block;width:min(900px,calc(100vw - 52px));max-height:calc(100dvh - 104px);object-fit:contain;zoom:var(--viewer-zoom,1)}
header{position:sticky;top:0;z-index:2;background:#fff}
main{zoom:var(--viewer-zoom,1)}
.zoom-controls{display:inline-flex;white-space:nowrap}
.zoom-controls button{min-width:32px;padding:4px 7px;font-size:13px}
.zoom-controls button+button{border-left:0}
.zoom-controls button:disabled{opacity:.45;cursor:default}
.delivery-sections{display:inline-flex;margin-bottom:12px}.delivery-sections button+button{border-left:0}.delivery-sections button[aria-pressed=true]{background:#191919;color:#fff}
#mainFilterLabel:focus-within,#podcastSortLabel:focus-within{outline:none}
#mainFilter:focus-visible,#podcastSort:focus-visible{outline:1px solid #222;outline-offset:1px}
</style><header><div><b>EditCue　剪輯師版</b>${zoomControls}</div></header>
<main><p id="message" role="status"></p><h1 id="title"></h1>
<div class="delivery-sections" role="group" aria-label="選擇剪輯指示"><button type="button" id="showMain" aria-pressed="true">正片</button><button type="button" id="showShorts" aria-pressed="false">短影音</button><button type="button" id="showPodcast" aria-pressed="false">Podcast</button></div>
<div class="bar">
 <label id="mainFilterLabel">篩選　<select id="mainFilter" aria-label="篩選正片標示"><option value="all">全部</option><option value="cut">剪掉</option><option value="card">圖卡</option><option value="textcard">字卡</option></select></label>
 <label id="podcastSortLabel" hidden>剪除排序　<select id="podcastSort"><option value="backward" selected>倒序（由後往前）</option><option value="forward">正序（由前往後）</option></select></label>
 <span class="progress" id="progress" aria-live="polite"></span>
</div><div id="list"></div></main>
<dialog id="imagePreview" aria-label="圖片預覽"><div class="preview-panel">
<div class="preview-controls"><span id="previewName"></span><div class="preview-actions">${zoomControls}<form method="dialog"><button type="submit" autofocus>關閉</button></form></div></div>
<div class="preview-viewport"><img id="previewImage" alt=""></div>
</div></dialog>
`;
const editorBody=String.raw`<script>
'use strict';
const el=id=>document.getElementById(id);
const names={cut:'剪掉',card:'插入圖卡',visual:'插入圖卡',textcard:'插入字卡',short:'短影音',highlight:'片頭預告',move:'移動段落',captions:'特殊需求',other:'其他備註'};
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clock=v=>String(v||'').replace(/^00:/,'').replace(',','.');
const podcastClock=v=>String(v||'').replace(/[.,]\d+$/,'').replace(/^00:(?=\d{2}:\d{2}$)/,'');
let project,items=[],cuts=new Set(),assets=new Map(),checks=new Set(),key='';
let section='main',visibleItems=[];
const sectionButtons={main:'showMain',shorts:'showShorts',podcast:'showPodcast'};
const isShortSpecial=cue=>cue.kind==='captions'&&cue.editScope==='short';
const isCut=cue=>cue.kind==='cut'||(typeof cue.phrase?.source==='string'&&cue.action==='cut');
const bySource=(a,b)=>a.rows[0].i-b.rows[0].i;
const checkKey=cue=>section==='podcast'?'podcast:'+cue.signature:cue.signature;
function range(item){
 const rows=item.rows,a=rows[0],b=rows.at(-1);
 if(section==='podcast')return [podcastClock(a.start),podcastClock(b.end)].filter(Boolean).join('–');
 return [clock(a.start)+(b.end?'–'+clock(b.end):''),'字幕 '+a.seq+(a.seq===b.seq?'':'–'+b.seq)].filter(Boolean).join('　');
}
function signature(item){
 const fields=[item.id,item.kind,item.rows.map(r=>[r.uid,r.text,r.start,r.end]),item.detail,item.title,item.assetId,item.referenceAssetId,item.shortOrder];
 if(item.phrase)fields.push(item.action,item.phrase);
 if(isShortSpecial(item))fields.push('short');
 return JSON.stringify(fields);
}
async function show(data){
 if(!Array.isArray(data.rows)||!Array.isArray(data.annotations))throw Error('請選擇 EditCue 剪輯包或 JSON 工作檔');
 const lookup=new Map(data.rows.map((r,i)=>[r.uid,{...r,i,seq:r.seq||i+1}]));
 const notes=(data.redNotes||[]).map(n=>({id:n.id,kind:'other',detail:n.text,phrase:n.phrase,action:n.action,rowIds:[n.afterUid||data.rows[0]?.uid]}));
 const all=[...data.annotations,...notes].map(c=>({...c,rows:(c.rowIds||[]).map(id=>lookup.get(id)).filter(Boolean).sort((a,b)=>a.i-b.i)})).filter(c=>c.rows.length);
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([data.title,data.sourceName,data.rows.map(r=>r.uid)])));
 key='editcue:editor-beta:'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
 try{checks=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{checks=new Set()}
 project=data;assets=new Map((data.assets||[]).map(a=>[a.id,a]));
 cuts=new Set(all.filter(c=>c.kind==='cut').flatMap(c=>c.rows.map(r=>r.i)));
 items=all.map(c=>({...c,rows:c.kind==='cut'?c.rows:c.rows.filter(r=>!cuts.has(r.i))})).filter(c=>c.rows.length).sort((a,b)=>a.rows[0].i-b.rows[0].i);
 items.forEach((c,i)=>{c.index=i;c.signature=signature(c)});
 section=items.length>0&&items.every(c=>c.kind==='short'||isShortSpecial(c))?'shorts':'main';
 el('title').textContent=data.title||'剪輯指示';el('message').textContent='';render();
}
function assetMarkup(id){
 const a=assets.get(id);if(!a)return '';
 const name=escape(a.name||a.code||'圖卡');
 if(!/^data:image\/(png|jpeg|webp|gif);base64,/i.test(a.dataUrl||''))return '<div>'+name+'</div>';
 return '<button type="button" class="asset" data-preview-asset="'+escape(id)+'" aria-label="放大預覽 '+name+'"><img alt="" src="'+escape(a.dataUrl)+'">放大預覽</button>';
}
function textcardContent(card){
 const name=(card.title||'').trim();
 const text=(card.detail||'').trim();
 if(!name&&!text)return '';
 const [heading,...body]=text.split(/\r\n?|\n/);
 return '<div class="textcard-content"><div class="textcard-caption">'+
  (name?'<strong>'+escape(name)+'</strong>':'')+(text?'<small>上畫面文字</small>':'')+'</div>'+
  (text?'<div class="textcard-copy"><p class="line"><strong>'+escape(heading)+'</strong></p>'+
   (body.length?'<p class="line">'+escape(body.join('\n'))+'</p>':'')+'</div>':'')+'</div>';
}
function shortDetails(cue){
 const text=[...new Set([cue.title,cue.detail].filter(Boolean))].join('\n');
 if(!text)return '';
 const blocks=[{label:'',lines:[]}];
 for(const line of text.split(/\r\n?|\n/)){
  const heading=line.match(/^\s*(?:[0-9０-９]+[.．、)）]\s*)?(短影音標題|預覽標題句子)\s*[:：]\s*(.*)$/);
  if(heading)blocks.push({label:heading[1],lines:[heading[2]]});
  else if(blocks.at(-1).label&&/^\s*[0-9０-９]+[.．、)）]\s*[^:：]+[:：]/.test(line))blocks.push({label:'',lines:[line]});
  else blocks.at(-1).lines.push(line);
 }
 return blocks.map(({label,lines})=>{
  const value=lines.join('\n').trim();
  const body=value?'<p class="line">'+escape(value)+'</p>':'';
  if(!label||!value)return label?'<p class="line">'+escape(label)+'</p>':body;
  const style=label==='預覽標題句子'?' is-preview':'';
  return '<div class="short-detail'+style+'"><strong>'+escape(label)+'</strong>'+body+'</div>';
 }).join('');
}
function podcastKeptText(row,from=0,to=(row.text||'').length,source=row.text||''){
 const removed=items.filter(c=>c.action==='cut'&&c.phrase?.source===source&&c.rows[0].uid===row.uid)
  .map(c=>c.phrase).sort((a,b)=>a.start-b.start);
 let kept='',offset=from;
 for(const {start,end} of removed){
  if(end<=offset||start>=to)continue;
  kept+=source.slice(offset,Math.max(offset,start));
  offset=Math.min(end,to);
 }
 return (kept+source.slice(offset,to)).trim();
}
function podcastNeighbor(index,direction){
 for(let i=index;i>=0&&i<project.rows.length;i+=direction){
  if(cuts.has(i))continue;
  const kept=podcastKeptText(project.rows[i]);
  if(kept)return kept;
 }
 return '';
}
function podcastContext(first,last,phrase){
 const prefix=phrase?podcastKeptText(first,0,phrase.start,phrase.source):'';
 const suffix=phrase?podcastKeptText(last,phrase.end,phrase.source.length,phrase.source):'';
 const before=prefix||podcastNeighbor(first.i-1,-1)||'片頭（無前文）';
 const after=suffix||podcastNeighbor(last.i+1,1)||'片尾（無後文）';
 const removed=phrase?phrase.source.slice(phrase.start,phrase.end):
  first.i===last.i?first.text:[first.text,last.text].filter(Boolean).join(' … ');
 return '<div class="podcast-context"><p><strong>前一句</strong><span>'+escape(before)+'</span></p>'+
  '<p class="podcast-removed"><strong>剪掉</strong><span>'+escape(removed)+'</span></p>'+
  '<p><strong>後一句</strong><span>'+escape(after)+'</span></p></div>';
}
function rowMarkup(c,n){
 const r=c.rows,first=r[0],last=r.at(-1),done=checks.has(checkKey(c)),podcast=section==='podcast';let info='';
 const phrase=typeof c.phrase?.source==='string'?c.phrase:null;
 const phraseCut=phrase&&c.action==='cut';
 if(podcast){
  info=podcastContext(first,last,phraseCut?phrase:null);
 }else if(phrase){
  const before=phrase.source.slice(0,phrase.start),target=phrase.source.slice(phrase.start,phrase.end),after=phrase.source.slice(phrase.end);
  const tag=phraseCut?'del':'mark';
  info='<p class="line'+(phraseCut?' phrase-cut':'')+'">「'+escape(before)+'<'+tag+'>'+escape(target)+'</'+tag+'>'+escape(after)+'」</p>';
  if(phraseCut)info+='<p class="line">剪後保留「'+escape(before+after)+'」</p>';
 }else if(c.kind==='cut'){
  let a=first.i-1,b=last.i+1;while(cuts.has(a))a--;while(cuts.has(b))b++;
  const previous=project.rows[a],next=project.rows[b];
  const side=(row,label)=>row?'<div class="kept"><strong>'+label+'</strong><p>'+escape(row.text)+'</p></div>':'';
  info='<div class="cut-context">'+side(previous,'保留前文')+'<div class="removed"><strong>剪掉以下台詞</strong><p><del>'+escape(r.map(x=>x.text).join('\n'))+'</del></p></div>'+side(next,'保留後文')+'</div>';
 }else{
  const multiple=first.i!==last.i;
  info='<div class="cue-lines"><span><strong>'+(multiple?'起點':'對照台詞')+'</strong>「'+escape(first.text)+'」</span>';
  if(multiple)info+='<span><strong>終點</strong>「'+escape(last.text)+'」</span>';
  info+='</div>';
 }
 const label=phrase?(phraseCut?'只剪選取文字':'文字註記'):c.kind==='short'?'第 '+n+' 段':names[c.kind]||'其他需求';
 const extra=[...new Set([c.title,c.detail].filter(Boolean))].join('　');
 const content=podcast?'':c.kind==='short'?shortDetails(c):c.kind==='textcard'?textcardContent(c):extra?'<p class="line">'+escape(extra)+'</p>':'';
 const context=podcast||c.kind==='cut'||phrase?'':'<details><summary>展開對照台詞</summary><p class="line">'+escape(r.map(x=>x.text).join(' '))+'</p></details>';
 const images=podcast?'':assetMarkup(c.assetId)+assetMarkup(c.referenceAssetId);
 const style=phraseCut?'cut':Object.hasOwn(names,c.kind)?c.kind:'other';
 const metadata=range(c);
 const position=podcast?metadata:'字幕 '+first.seq;
 const meta=metadata?'<span class="meta">'+(phrase&&!podcast?'字幕位置　':'')+escape(metadata)+'</span>':'';
 const tag=podcast&&!phraseCut&&metadata?'':'<span class="tag '+style+'">'+escape(label)+'</span>';
 const deliveryName=(c.kind==='card'||c.kind==='visual')&&assets.get(c.assetId)?.deliveryName;
 const assetFile=deliveryName?'<strong class="asset-file">'+escape(deliveryName)+'</strong>':'';
 return '<article class="item'+(podcast?' podcast-item':'')+(done?' done':'')+'"><div class="info"><div class="pair">'+tag+assetFile+meta+'</div>'+info+content+images+context+'</div><button class="check" data-index="'+c.index+'" aria-label="'+escape([label,position,'完成'].filter(Boolean).join('，'))+'" aria-pressed="'+done+'">'+(done?'✓':'')+'</button></article>';
}
function progress(){el('progress').textContent='✓ 已完成　'+visibleItems.filter(c=>checks.has(checkKey(c))).length+' / '+visibleItems.length}
function matchesMainFilter(cue,filter){
 if(filter==='cut')return isCut(cue);
 if(filter==='card')return cue.kind==='card'||cue.kind==='visual';
 return filter==='all'||cue.kind===filter;
}
function render(){
 for(const [view,id] of Object.entries(sectionButtons))el(id).setAttribute('aria-pressed',String(section===view));
 el('mainFilterLabel').hidden=section!=='main';
 el('podcastSortLabel').hidden=section!=='podcast';
 let groups,empty;
 if(section==='shorts'){
  const list=items.filter(c=>c.kind==='short').sort((a,b)=>(a.shortOrder??Infinity)-(b.shortOrder??Infinity));
  groups=[['短影音',list],['短影音特殊需求',items.filter(isShortSpecial)]];
  empty='尚無短影音段落。';
 }else if(section==='podcast'){
  const order=el('podcastSort').value==='forward'?1:-1;
  const list=items.filter(isCut).sort((a,b)=>order*(bySource(a,b)||((a.phrase?.start??0)-(b.phrase?.start??0))));
  groups=[['剪除清單',list]];
  empty='這份工作檔尚未標示要剪掉的段落。';
 }else{
  const filter=el('mainFilter').value;
  const main=items.filter(c=>!['highlight','short'].includes(c.kind)&&!isShortSpecial(c)&&matchesMainFilter(c,filter));
  groups=filter==='all'?[['片頭預告',items.filter(c=>c.kind==='highlight')],['正片',main]]:[['正片',main]];
  empty=filter==='all'?'這份工作檔尚未標示正片剪輯需求。':'沒有符合這個篩選的標示。';
 }
 visibleItems=groups.flatMap(([,list])=>list);
 el('list').innerHTML=groups.filter(([,list])=>list.length).map(([name,list])=>'<section><h2>'+name+'</h2>'+(name==='短影音'&&project.shortTitle?'<p id="subtitle">'+escape(project.shortTitle)+'</p>':'')+list.map((c,i)=>rowMarkup(c,i+1)).join('')+'</section>').join('')||'<p>'+empty+'</p>';
 progress();
}
const preview=el('imagePreview');
let zoom=100;
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-zoom]')?.dataset.zoom;
 if(!action)return;
 zoom=action==='reset'?100:Math.max(80,Math.min(160,zoom+Number(action)));
 document.documentElement.style.setProperty('--viewer-zoom',zoom/100);
 for(const button of document.querySelectorAll('[data-zoom="reset"]'))button.textContent=zoom+'%';
 for(const button of document.querySelectorAll('[data-zoom="-10"]'))button.disabled=zoom===80;
 for(const button of document.querySelectorAll('[data-zoom="10"]'))button.disabled=zoom===160;
});
preview.onclick=e=>{if(e.target===preview)preview.close()};
el('list').onclick=e=>{
 const imageButton=e.target.closest('[data-preview-asset]');
 if(imageButton){
  const asset=assets.get(imageButton.dataset.previewAsset);
  const name=asset.deliveryName||asset.name||asset.code||'圖卡';
  el('previewName').textContent=name;
  el('previewImage').alt=name;
  el('previewImage').src=asset.dataUrl;
  preview.showModal();
  return;
 }
 const btn=e.target.closest('.check');if(!btn)return;const id=checkKey(items[Number(btn.dataset.index)]),on=!checks.has(id);
 if(on)checks.add(id);else checks.delete(id);btn.setAttribute('aria-pressed',on);btn.textContent=on?'✓':'';btn.closest('article').classList.toggle('done',on);progress();
 try{localStorage.setItem(key,JSON.stringify([...checks]))}catch{el('message').textContent='這次勾選無法儲存在瀏覽器。'}
};
el('mainFilter').onchange=render;
el('podcastSort').onchange=render;
for(const [view,id] of Object.entries(sectionButtons))el(id).onclick=()=>{section=view;render()};
show(JSON.parse(document.getElementById('episode').textContent)).catch(e=>el('message').textContent=e.message);
</script></html>`;

