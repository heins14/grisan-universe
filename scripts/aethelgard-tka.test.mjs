import test from "node:test";
import assert from "node:assert/strict";
import { buildAethelgardQuestionBank, normalizeAethelgardQuestion } from "../supabase/functions/universe-games/aethelgard-tka.mjs";
const uuid=(n)=>"00000000-0000-4000-8000-"+String(n).padStart(12,"0");
const q=(id=1,overrides={})=>({id:uuid(id),question_type:"multiple_choice",question_text:"Berapakah 6 x 7?",subtest:"Matematika",options:[{key:"A",text:"42"},{key:"B",text:"36"},{key:"C",text:"48"}],correct_option:"A",...overrides});
test("normalizes valid TKA multiple-choice items to Aethelgard question shape",()=>{
 const item=normalizeAethelgardQuestion(q());
 assert.deepEqual(item,{id:uuid(1),category:"Matematika",q:"Berapakah 6 x 7?",a:"42",o:["42","36","48"]});
});
test("maps known subject labels and safely falls back to mixed category",()=>{
 assert.equal(normalizeAethelgardQuestion(q(2,{subtest:"IPA"})).category,"Sains");
 assert.equal(normalizeAethelgardQuestion(q(3,{subtest:"Bahasa Inggris"})).category,"Bahasa Inggris");
 assert.equal(normalizeAethelgardQuestion(q(4,{subtest:"Pendidikan Pancasila"})).category,"Umum");
 assert.equal(normalizeAethelgardQuestion(q(5,{subtest:"Tematik"})).category,"Campuran");
});
test("rejects malformed questions and invalid answer keys",()=>{
 assert.equal(normalizeAethelgardQuestion(q(6,{question_type:"essay"})),null);
 assert.equal(normalizeAethelgardQuestion(q(7,{correct_option:"D"})),null);
 assert.equal(normalizeAethelgardQuestion(q(8,{options:[{key:"A",text:" "},{key:"A",text:"Duplikat"}]})),null);
 assert.equal(normalizeAethelgardQuestion(q(9,{id:"not-a-uuid"})),null);
});
test("selects a deterministic bounded pack and preserves answer-option alignment",()=>{
 const rows=Array.from({length:30},(_,i)=>q(i+1));
 const first=buildAethelgardQuestionBank(rows,"player-1",12);
 const second=buildAethelgardQuestionBank(rows,"player-1",12);
 assert.deepEqual(first,second);
 assert.equal(first.Matematika.length,12);
 for(const item of first.Matematika){assert.ok(item.o.includes(item.a));assert.ok(item.q);}
});
test("uses the assigned package subject when individual rows omit subtest",()=>{
 const row=q(40,{subtest:undefined,subject:undefined,category:undefined});
 const bank=buildAethelgardQuestionBank([row],"player-2",10,"Bahasa Inggris");
 assert.equal(bank["Bahasa Inggris"].length,1);
});
test("invalid seed or limits return an empty bank",()=>{
 assert.deepEqual(buildAethelgardQuestionBank([], "", 20),{});
 assert.deepEqual(buildAethelgardQuestionBank([], "seed", 0),{});
});
