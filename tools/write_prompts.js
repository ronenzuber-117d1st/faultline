// node tools/write_prompts.js  ->  art/prompts.md (every prompt as plain text)
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),q=require('../art/prompts.js'),A=JSON.parse(fs.readFileSync(R+'/art/anims.json'));
let o='# Faultline art prompts\n\nGenerated from `prompts.js`.\n';const b=(t,p)=>o+=`\n### ${t}\n\n\`\`\`\n${p}\n\`\`\`\n`;
for(const h in q.HEROES){o+=`\n## ${q.HEROES[h].name}\n`;b('Key art (attach art/reference/'+h+'.png)',q.masterPrompt(h));b('Model sheet (attach the approved key art)',q.turnPrompt(h));for(const a in A[h].anims)b(`${a} (attach key art + art/guides/${h}/${a}.png)`,q.animPrompt(h,a,A[h].anims[a].note))}
o+='\n## Enemies\n';for(const k in q.FOES)b(q.FOES[k][0]+' (attach art/reference/'+k+'.png)',q.foePrompt(k));o+='\n## Shared\n';b('Fix one frame',q.fixPrompt);b('Street background',q.bgPrompt);fs.writeFileSync(R+'/art/prompts.md',o);
