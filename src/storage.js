const STORAGE_KEY="toeic-quest.rpg.v2";
let lastSave=null,saveStatus="本機自動存檔",blocked=false;
function currentChapter(){
 return (STAGES.find(t=>!S.clears[t.id])||STAGES.at(-1)).chapter||1;
}
function persist(){
 if(!S.profile.characterId||blocked)return;
 try{
  const snapshot=JSON.stringify({app:"toeic-quest-file",version:1,nextWordId,state:S});
  if(snapshot===lastSave)return;
  if(localStorage.getItem(STORAGE_KEY)!==lastSave){
   blocked=true;saveStatus="其他分頁已更新，請先匯出備份再重新整理";return;
  }
  localStorage.setItem(STORAGE_KEY,snapshot);
  lastSave=snapshot;saveStatus="已自動儲存";
 }catch{saveStatus="無法自動儲存，請匯出 JSON 備份"}
}
function clearLocal(){
 try{if(!blocked)localStorage.removeItem(STORAGE_KEY)}catch{}
 lastSave=null;
}
function boot(){
 try{
  lastSave=localStorage.getItem(STORAGE_KEY);
  if(lastSave){importSaveData(JSON.parse(lastSave),true);return}
 }catch{saveStatus="本機存檔無法讀取，請載入備份"}
 render();
}
