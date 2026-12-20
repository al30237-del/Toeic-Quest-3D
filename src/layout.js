function render(){
  ensureDaily();
  persist();
  const app=document.getElementById("app");
  if(ui.battle){app.innerHTML=battleHtml()+toastHtml();World.mount();afterBattleRender();return;}
  if(!S.profile.characterId){app.innerHTML=selectHtml()+toastHtml();preview(previewHero);return;}
  let body="";
  if(ui.tab==="map")body=adventureHtml()+mapHtml();
  else if(ui.tab==="cards")body=cardsHtml();
  else if(ui.tab==="words")body=wordsHtml();
  else if(ui.tab==="mistakes")body=mistakesHtml();
  else body=characterHtml();
  app.innerHTML='<div class="wrap '+(ui.tab==="map"?"world":"")+'">'+headerHtml()+'<div class="autosave">'+esc(saveStatus)+'</div>'+body+'</div>'+navHtml()+sheetHtml()+toastHtml();
  World.mount();
}
function toastHtml(){return ui.toast?'<div class="toast anim-pop" role="status">'+esc(ui.toast)+'</div>':"";}

let previewHero="mage";
