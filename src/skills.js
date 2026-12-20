function activateSkill(){
 const b=ui.battle,skill=character().skill;
 if(!b||b.phase!=="question"||b.armed||b.energy<3||b.confirmExit)return;
 if(skill.heal&&b.playerHp===b.maxHp)return;
 b.energy=0;
 if(skill.heal)b.playerHp=Math.min(b.maxHp,b.playerHp+Math.ceil(b.maxHp*skill.heal));
 else b.armed=true;
 render();
}
function skillHtml(b){
 const s=character().skill,ready=b.energy===3&&!b.armed&&(!s.heal||b.playerHp<b.maxHp);
 return '<button data-act="skill" class="skill" '+(ready?'':'disabled')+'><b>✦ '+s.name+'　'+(b.armed?'已蓄力':b.energy+' / 3')+'</b><span>'+s.desc+'　每答對一題蓄能一格</span></button>';
}
