// The receipt recaps one fictional result. It does not serialize any part of the
// save, identify a player, or send anything by itself.
const cap=(value,n)=>{
 const cleaned=typeof value==='string'?value.replace(/[\x00-\x1f\x7f]+/gu,' ').replace(/\s+/gu,' ').trim():'';
 const letters=Array.from(cleaned);
 return letters.length>n?letters.slice(0,n-1).join('')+'…':cleaned;
};
export function cleanGameUrl(value){
 try{
  const parsed=new URL(value);
  if(!['http:','https:'].includes(parsed.protocol))return '';
  parsed.search='';parsed.hash='';parsed.username='';parsed.password='';
  return parsed.href;
 }catch{return '';}
}
export function shareMoment(entry={},url=''){
 const subject=cap(entry.subject,100)||'An incident at Wonderland World';
 const choice=cap(entry.choice,76);
 const line=cap(entry.line,220);
 const status=cap(entry.status,30)||'Sent';
 const face=Number.isInteger(entry.face)&&entry.face>=1&&entry.face<=20?entry.face:null;
 const link=cleanGameUrl(url);
 const tag=face?'D20 '+face+'  /  '+status:status;
 return {subject,choice,line,status,face,tag,link,
  text:['RollForComp · Guest Relations',subject,tag,choice&&'Reply: '+choice,line,link].filter(Boolean).join('\n')};
}
function canvasText(ctx,value,width,limit){
 const lines=[];let line='';
 const append=word=>{
  if(!word)return;
  if(ctx.measureText(word).width<=width){
   if(line&&ctx.measureText(line+' '+word).width>width){lines.push(line);line='';}
   line=line?line+' '+word:word;return;
  }
  if(line){lines.push(line);line='';}
  for(const ch of word){
   if(line&&ctx.measureText(line+ch).width>width){lines.push(line);line='';}
   line+=ch;
  }
 };
 value.split(/\s+/u).forEach(append);if(line)lines.push(line);
 if(lines.length>limit){
  lines.length=limit;const last=Array.from(lines[limit-1]);
  while(last.length&&ctx.measureText(last.join('')+'…').width>width)last.pop();
  lines[limit-1]=last.join('')+'…';
 }
 return lines;
}
function print(ctx,value,{x=79,y,width=920,font,color,leading,limit=2}){
 ctx.font=font;ctx.fillStyle=color;
 const lines=canvasText(ctx,value,width,limit);
 lines.forEach((line,i)=>ctx.fillText(line,x,y+i*leading));
 return y+lines.length*leading;
}
function dice(ctx,cx,cy,r,face){
 const points=[[0,-.92],[.83,-.46],[.89,.51],[0,.96],[-.89,.51],[-.83,-.46]];
 const shape=(p,fill)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(cx+x*r,cy+y*r):ctx.moveTo(cx+x*r,cy+y*r));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle='#153a66';ctx.lineWidth=3;ctx.stroke();};
 shape(points,'#91c4fb');
 shape([points[0],[-.51,-.25],[.51,-.25]],'#b5dcff');
 shape([points[2],[.51,-.25],[0,.65]],'#6b9de0');
 shape([points[4],[-.51,-.25],[0,.65]],'#7eb4ed');
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#152d50';ctx.font='bold 62px system-ui, sans-serif';ctx.fillText(String(face??'?'),cx,cy+8);ctx.restore();
}
export function makeMomentPng(m,makeCanvas=()=>document.createElement('canvas')){
 return new Promise((resolve,reject)=>{
  const canvas=makeCanvas();canvas.width=1080;canvas.height=1080;
  const ctx=canvas.getContext('2d');
  if(!ctx||typeof canvas.toBlob!=='function') {reject(Error('PNG export is unavailable. Copy the text instead.'));return;}
  ctx.fillStyle='#182842';ctx.fillRect(0,0,1080,1080);
  ctx.fillStyle='#f6f9fd';ctx.fillRect(36,37,1008,1006);
  ctx.strokeStyle='#a4bad5';ctx.lineWidth=2;ctx.strokeRect(54,55,972,970);
  ctx.fillStyle='#1855a2';ctx.fillRect(79,100,46,46);
  print(ctx,'W',{x:87,y:137,width:40,font:'800 32px system-ui, sans-serif',color:'#fff',leading:34,limit:1});
  print(ctx,'WONDERLAND WORLD',{x:147,y:134,width:700,font:'800 34px system-ui, sans-serif',color:'#17243a',leading:37,limit:1});
  print(ctx,'GUEST RELATIONS  /  SENT RECEIPT',{y:201,font:'700 24px ui-monospace, monospace',color:'#1855a2',leading:34,limit:1});
  ctx.fillStyle='#c6d9f0';ctx.fillRect(79,225,920,3);
  const afterTitle=print(ctx,m.subject,{y:311,width:690,font:'800 58px system-ui, sans-serif',color:'#17243a',leading:65,limit:2});
  dice(ctx,902,348,91,m.face);
  ctx.fillStyle='#e5f0ff';ctx.fillRect(79,afterTitle+6,920,78);
  print(ctx,m.tag.toUpperCase(),{x:103,y:afterTitle+55,width:870,font:'800 29px ui-monospace, monospace',color:'#1855a2',leading:35,limit:1});
  const afterChoice=m.choice?print(ctx,'Reply: '+m.choice,{y:afterTitle+138,font:'650 30px system-ui, sans-serif',color:'#526073',leading:37,limit:2}):afterTitle+115;
  if(m.line)print(ctx,m.line,{y:afterChoice+45,font:'650 40px Georgia, serif',color:'#17243a',leading:54,limit:4});
  ctx.fillStyle='#c6d9f0';ctx.fillRect(79,921,920,3);
  print(ctx,'ROLLFORCOMP  /  PLAY THE INBOX',{y:975,font:'800 25px ui-monospace, monospace',color:'#1855a2',leading:34,limit:1});
  if(m.link)print(ctx,new URL(m.link).hostname,{y:1011,font:'600 22px system-ui, sans-serif',color:'#526073',leading:26,limit:1});
  canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Could not create the PNG. Copy the text instead.')),'image/png');
 });
}

export function openShare(entry,{url=globalThis.location?.href}={}){
 const moment=shareMoment(entry,url), previous=document.activeElement;
 const old=document.querySelector('dialog[data-moment-share]');
 if(old){old.close?.();old.remove();}
 const create=(tag,text)=>{
  const element=document.createElement(tag);
  if(text!==undefined)element.textContent=text;
  return element;
 };
 const button=(text,variant='secondary')=>{const b=create('button',text);b.type='button';b.className=variant;return b;};
 const dialog=create('dialog');dialog.dataset.momentShare='';dialog.setAttribute('aria-labelledby','moment-title');
 const header=create('div');header.className='dialog-head';
 const heading=create('h2','Share this sent moment');heading.id='moment-title';
 const close=button('Close');header.append(heading,close);
 const privacy=create('p','Only the fictional ticket and its result are included. Your identity, progress, and score stay here.');
 const label=create('label','Share preview');label.htmlFor='moment-preview';
 const preview=create('textarea');preview.id='moment-preview';preview.readOnly=true;preview.rows=7;preview.value=moment.text;
 preview.style.cssText='display:block;width:100%;resize:vertical;min-height:8rem;margin:.35rem 0;padding:.55rem;font:inherit;color:inherit;border:1px solid #8091a8;border-radius:5px';
 label.style.cssText='display:block;margin-top:.75rem;font-weight:650';
 const actions=create('div');actions.className='actions';
 const copy=button('Copy moment'), link=button('Copy game link'), png=button('Download PNG','primary');
 if(!moment.link)link.hidden=true;
 const status=create('p');status.setAttribute('role','status');
 const fallbackLabel=create('label','Select and copy');fallbackLabel.htmlFor='moment-copy-field';fallbackLabel.hidden=true;
 const fallback=create('textarea');fallback.id='moment-copy-field';fallback.readOnly=true;fallback.rows=3;fallback.hidden=true;fallback.style.cssText=preview.style.cssText;
 actions.append(copy,link,png);
 dialog.append(header,privacy,label,preview,actions,status,fallbackLabel,fallback);
 function finish(){
  if(!dialog.isConnected)return;
  dialog.remove();
  if(previous instanceof HTMLElement&&previous.isConnected)previous.focus();
 }
 close.addEventListener('click',()=>{
  if(typeof dialog.close==='function')dialog.close();else finish();
 });
 dialog.addEventListener('close',finish,{once:true});
 dialog.addEventListener('keydown',event=>{if(event.key==='Escape'&&typeof dialog.showModal!=='function')finish();});
 async function copyValue(value,confirmation){
  fallback.hidden=fallbackLabel.hidden=true;
  try{await navigator.clipboard.writeText(value);status.textContent=confirmation;}
  catch{
   fallback.value=value;fallback.hidden=fallbackLabel.hidden=false;fallback.focus();fallback.select();
   status.textContent='Copy from the selected text below.';
  }
 }
 copy.addEventListener('click',()=>void copyValue(moment.text,'Moment copied.'));
 link.addEventListener('click',()=>void copyValue(moment.link,'Game link copied.'));
 png.addEventListener('click',async()=>{
  png.disabled=true;
  try{
   const file=await makeMomentPng(moment);
   if(!dialog.isConnected)return;
   const href=URL.createObjectURL(file);const a=create('a');a.href=href;a.download='rollforcomp-sent-moment.png';
   dialog.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),60_000);
   status.textContent='PNG ready. Check your downloads.';
  }catch(error){status.textContent=error.message||'The PNG could not be saved. Copy the text instead.';}
  finally{png.disabled=false;}
 });
 document.body.append(dialog);
 if(typeof dialog.showModal==='function')dialog.showModal();else{dialog.setAttribute('open','');dialog.setAttribute('role','dialog');close.focus();}
 return dialog;
}
