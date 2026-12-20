const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=__dirname;
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
let html=read('index.html');
html=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>'<style>'+read(f).replaceAll('../assets/','assets/')+'</style>');
let scripts='';
html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>{
 const code=read(f);new vm.Script(code,{filename:f});
 scripts+=code+'\n;';
 return '<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>';
});
new vm.Script(scripts);
const license=read('vendor/THREE-LICENSE.txt');
html=html.replace('</head>',()=> '<!--\n'+license+'\n-->\n</head>');
const imgs={};
html=html.replace(/assets\/[\w-]+\.webp/g,f=>imgs[f]??='data:image/webp;base64,'+fs.readFileSync(path.join(root,f)).toString('base64'));
const output=path.resolve(process.argv[2]||'TOEIC-QUEST-3D.html');
fs.writeFileSync(output,html);console.log(output,html.length);
