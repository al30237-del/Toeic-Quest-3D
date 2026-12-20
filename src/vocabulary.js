function wordFormHtml(w){
  const v=w||{word:"",meaning:"",pos:"名詞",phonetic:"",example:"",exampleZh:"",category:"未分類"};
  return '<form id="word-form" class="panel" style="padding:16px;margin-bottom:14px">'
  +'<h3 style="margin:0 0 12px;font-size:17px">'+(w?"✏️ 編輯單字":"➕ 新增單字")+'</h3>'
  +'<div style="display:grid;gap:10px">'
  +'<label class="small" style="font-weight:700">英文單字 *<input name="word" class="field" style="margin-top:5px" required maxlength="60" value="'+esc(v.word)+'" placeholder="e.g. schedule" autocomplete="off" autocapitalize="none" /></label>'
  +'<label class="small" style="font-weight:700">中文意思 *<input name="meaning" class="field" style="margin-top:5px" required maxlength="120" value="'+esc(v.meaning)+'" placeholder="e.g. 行程；安排" /></label>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
  +'<label class="small" style="font-weight:700">詞性<select name="pos" class="field" style="margin-top:5px">'
  +POS_OPTIONS.map(p=>'<option '+(p===v.pos?"selected":"")+'>'+p+'</option>').join("")+'</select></label>'
  +'<label class="small" style="font-weight:700">分類<select name="category" class="field" style="margin-top:5px">'
  +CATEGORIES.map(c=>'<option '+(c===v.category?"selected":"")+'>'+c+'</option>').join("")+'</select></label></div>'
  +'<label class="small" style="font-weight:700">音標<input name="phonetic" class="field" style="margin-top:5px" maxlength="60" value="'+esc(v.phonetic)+'" placeholder="/ˈskedʒuːl/" /></label>'
  +'<label class="small" style="font-weight:700">英文例句<input name="example" class="field" style="margin-top:5px" maxlength="300" value="'+esc(v.example)+'" placeholder="The meeting is scheduled for Monday." /></label>'
  +'<label class="small" style="font-weight:700">例句翻譯<input name="exampleZh" class="field" style="margin-top:5px" maxlength="300" value="'+esc(v.exampleZh)+'" placeholder="會議安排在星期一。" /></label>'
  +'</div>'
  +'<div style="display:flex;gap:10px;margin-top:14px">'
  +'<button type="submit" class="btn-gold" style="flex:1;padding:13px">'+(w?"儲存修改":"新增單字")+'</button>'
  +'<button type="button" class="btn-soft" data-act="word-cancel" style="padding:13px 18px">取消</button></div>'
  +'<p class="faint tiny" style="margin:10px 0 0">新增的單字會立刻進入戰鬥題庫與「自訂單字副本」。</p>'
  +'</form>';
}
function wordsHtml(){
  const q=ui.wordSearch.trim().toLowerCase();
  const list=S.words.filter(w=>(ui.wordCat==="全部"||w.category===ui.wordCat)
    &&(!q||w.word.toLowerCase().includes(q)||w.meaning.includes(q)));
  let h='<h2 style="font-size:21px;margin:2px 0 6px">📚 單字管理中心</h2>'
  +'<p class="dim small" style="margin:0 0 14px;line-height:1.7">共 '+S.words.length+' 個單字（內建 '+S.words.filter(w=>w.source==="builtin").length+' · 自訂 '+S.words.filter(w=>w.source==="custom").length+'）。新增、編輯、刪除、分類都可以，新增後立刻進戰鬥。</p>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">'
  +'<button type="button" class="btn-gold" data-act="word-add" style="padding:13px">➕ 新增單字</button>'
  +'<button type="button" class="btn-soft" data-act="word-batch" style="padding:13px">📋 批次貼上</button>'
  +'<button type="button" class="btn-soft" data-act="csv-import" style="padding:13px">📥 CSV 匯入</button>'
  +'<button type="button" class="btn-soft" data-act="csv-export" style="padding:13px">📤 CSV 匯出</button>'
  +'</div>';
  if(ui.showAdd)h+=wordFormHtml(null);
  if(ui.editingId){const w=S.words.find(x=>x.id===ui.editingId);if(w)h+=wordFormHtml(w);}
  if(ui.showBatch){
    h+='<form id="batch-form" class="panel" style="padding:16px;margin-bottom:14px">'
    +'<h3 style="margin:0 0 8px;font-size:17px">📋 批次貼上單字</h3>'
    +'<p class="dim small" style="line-height:1.7;margin:0 0 10px">一行一個單字，用逗號或 Tab 分隔：<br><code>word,中文意思,詞性,分類</code><br>詞性和分類可省略。例：<br><code>airport,機場,名詞,旅行交通</code></p>'
    +'<textarea name="batch" class="field" rows="6" placeholder="airport,機場,名詞,旅行交通&#10;ticket,票,名詞,旅行交通"></textarea>'
    +'<div style="display:flex;gap:10px;margin-top:12px"><button type="submit" class="btn-gold" style="flex:1;padding:13px">匯入這些單字</button>'
    +'<button type="button" class="btn-soft" data-act="word-cancel" style="padding:13px 18px">取消</button></div></form>';
  }
  h+='<input id="word-search" class="field" placeholder="🔍 搜尋英文或中文…" value="'+esc(ui.wordSearch)+'" autocomplete="off" />'
  +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0">'
  +["全部",...CATEGORIES].map(c=>'<button type="button" class="chip '+(ui.wordCat===c?"chip-on":"")+'" data-act="word-cat" data-id="'+c+'">'+c+'</button>').join("")
  +'</div>'
  +'<p class="faint tiny">顯示 '+list.length+' 個單字</p>'
  +'<div style="display:grid;gap:10px">'
  +(list.length?list.map(w=>
    '<div class="panel" style="padding:13px 14px">'
    +'<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">'
    +'<span class="font-game" style="font-size:19px;font-weight:900">'+esc(w.word)+'</span>'
    +'<button type="button" class="btn-soft" data-act="speak" data-text="'+esc(w.word)+'" aria-label="聆聽 '+esc(w.word)+' 發音" style="padding:4px 10px;min-height:32px">🔊</button>'
    +'<span class="dim tiny">'+esc(w.phonetic)+' · '+esc(w.pos)+'</span>'
    +'<span class="chip" style="padding:2px 9px;min-height:0;font-size:11px;margin-left:auto">'+esc(w.category)+'</span>'
    +(w.source==="custom"?'<span class="chip chip-on" style="padding:2px 9px;min-height:0;font-size:11px">自訂</span>':"")
    +(S.mistakes[w.id]?'<span class="chip" style="padding:2px 9px;min-height:0;font-size:11px;border-color:var(--rose);color:var(--rose)">📕 錯題</span>':"")
    +'</div>'
    +'<div style="font-weight:900;margin-top:5px">'+esc(w.meaning)+'</div>'
    +(w.example?'<div class="dim small" style="margin-top:4px;line-height:1.6">'+esc(w.example)+'<br>'+esc(w.exampleZh)+'</div>':"")
    +'<div class="faint tiny" style="margin-top:6px">答對 '+w.correctCount+' 次 · 答錯 '+w.wrongCount+' 次</div>'
    +'<div style="display:flex;gap:8px;margin-top:10px">'
    +'<button type="button" class="btn-soft" data-act="word-edit" data-id="'+w.id+'" style="flex:1;padding:9px">✏️ 編輯</button>'
    +'<button type="button" class="btn-soft" data-act="word-delete" data-id="'+w.id+'" style="flex:1;padding:9px;color:var(--rose)">🗑️ 刪除</button>'
    +'</div></div>').join("")
    :'<p class="dim" style="text-align:center;padding:24px 0">找不到符合的單字。</p>')
  +'</div>';
  return h;
}
function addWords(rows){
  let added=0,skipped=0;
  const seen=new Set(S.words.map(w=>w.word.toLowerCase()));
  for(const r of rows){
    const word=(r.word||"").trim(),meaning=(r.meaning||"").trim();
    if(!word||!meaning){skipped++;continue;}
    if(seen.has(word.toLowerCase())){skipped++;continue;}
    seen.add(word.toLowerCase());
    S.words.push({id:nextWordId++,word,meaning,
      pos:POS_OPTIONS.includes((r.pos||"").trim())?r.pos.trim():"名詞",
      phonetic:(r.phonetic||"").trim(),example:(r.example||"").trim(),exampleZh:(r.exampleZh||"").trim(),
      category:CATEGORIES.includes((r.category||"").trim())?r.category.trim():"未分類",
      source:"custom",correctCount:0,wrongCount:0});
    added++;
  }
  return{added,skipped};
}
function parseCsvLine(line){
  const out=[];let cur="",inQ=false;
  for(let i=0;i<line.length;i++){
    const c=line[i];
    if(inQ){if(c==='"'){if(line[i+1]==='"'){cur+='"';i++;}else inQ=false;}else cur+=c;}
    else if(c==='"')inQ=true;
    else if(c===","||c==="\t"){out.push(cur);cur="";}
    else cur+=c;
  }
  out.push(cur);return out.map(s=>s.trim());
}
function parseWordText(text){
  const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  if(!lines.length)return[];
  const first=parseCsvLine(lines[0]).map(s=>s.toLowerCase());
  const hasHeader=first.includes("word")||first.includes("單字")||first.includes("英文");
  const rows=hasHeader?lines.slice(1):lines;
  return rows.map(line=>{
    const p=parseCsvLine(line);
    if(hasHeader&&p.length>=7)return{word:p[0],meaning:p[1],pos:p[2],phonetic:p[3],example:p[4],exampleZh:p[5],category:p[6]};
    return{word:p[0],meaning:p[1],pos:p[2]||"",category:p[3]||"",phonetic:"",example:"",exampleZh:""};
  });
}
function downloadFile(name,content,type){
  const blob=new Blob([content],{type:type||"text/plain;charset=utf-8"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");a.href=url;a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function exportCsv(){
  const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
  const rows=[["word","meaning","pos","phonetic","example","exampleZh","category"].join(",")]
    .concat(S.words.map(w=>[w.word,w.meaning,w.pos,w.phonetic,w.example,w.exampleZh,w.category].map(q).join(",")));
  downloadFile("toeic-quest-words.csv","\uFEFF"+rows.join("\r\n"),"text/csv;charset=utf-8");
  toast("已匯出 "+S.words.length+" 個單字 CSV 📤");
}

/* ---------------- Mistakes ---------------- */
