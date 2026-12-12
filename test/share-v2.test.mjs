import assert from 'node:assert/strict';
import test from 'node:test';
import {cleanGameUrl, shareMoment, makeMomentPng} from '../docs/share-v2.mjs';

test('receipt includes only authored ticket fields; link omits credentials, query, hash',()=>{
 const entry={subject:'Queue incident',choice:'Verify the ride',line:'Everything is fine!',status:'Resolved',face:20,
  reply:'Some editable reply secret',seed:'hidden seed',score:'private score',sender:'Private identity'};
 const result=shareMoment(entry,'https://user:password@example.com/play/?save=hidden#details');
 assert.equal(result.link,'https://example.com/play/');
 assert.match(result.text,/D20 20.*Resolved/);
 assert.match(result.text,/Everything is fine!/);
 assert.doesNotMatch(result.text,/private|editable|identity|hidden|password|details/i);
 assert.equal(cleanGameUrl('javascript:alert(1)'),'');
 assert.equal(cleanGameUrl('invalid'),'');
});

test('handles long or invalid fields without exposing extra data',()=>{
 const receipt=shareMoment({subject:'🎡'.repeat(180),line:'First\nSecond',face:21,status:null});
 assert.equal(Array.from(receipt.subject).length,100);
 assert.equal(receipt.face,null);
 assert.equal(receipt.status,'Sent');
 assert.match(receipt.text,/First Second/);
});

test('PNG renders selected text and a numbered die; unsupported canvas fails cleanly',async()=>{
 const drawn=[];
 const ctx={
  fillText(value){drawn.push(value);},measureText:value=>({width:value.length*16}),
  fillRect(){},strokeRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},save(){},restore(){}
 };
 const canvas={getContext:()=>ctx,toBlob:(cb,type)=>cb(new Blob(['PNG'],{type}))};
 const moment=shareMoment({subject:'Queue incident',line:'Everything is fine!',face:8},'https://example.com/p');
 const blob=await makeMomentPng(moment,()=>canvas);
 assert.equal(blob.type,'image/png');
 assert.equal(canvas.width,1080);assert.equal(canvas.height,1080);
 assert.ok(drawn.includes('8'));
 assert.ok(drawn.includes('Everything is fine!'));
 await assert.rejects(makeMomentPng(moment,()=>({getContext:()=>null})),/Copy the text/);
});
