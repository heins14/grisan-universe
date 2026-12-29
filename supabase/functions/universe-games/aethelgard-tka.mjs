const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LETTERS="ABCDEF";
function hash(value){let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function categoryFor(value){
 const text=String(value??"").toLowerCase();
 if(/matematika|math|numerik|aljabar/.test(text))return "Matematika";
 if(/sains|ipa|science|biologi|fisika|kimia/.test(text))return "Sains";
 if(/inggris|english/.test(text))return "Bahasa Inggris";
 if(/umum|general|ppkn|pancasila|sejarah|geografi|bahasa/.test(text))return "Umum";
 return "Campuran";
}
export function normalizeAethelgardQuestion(payload,defaultCategory=""){
 if(!payload||typeof payload!=="object"||payload.question_type!=="multiple_choice"||typeof payload.id!=="string"||!UUID.test(payload.id))return null;
 const question=typeof payload.question_text==="string"?payload.question_text.trim():"";
 if(!question||question.length>8000||!Array.isArray(payload.options)||payload.options.length<2||payload.options.length>6)return null;
 const options=[];const seen=new Set();
 for(const item of payload.options){
  if(!item||typeof item!=="object"||typeof item.key!=="string"||!LETTERS.includes(item.key)||seen.has(item.key)||typeof item.text!=="string"||!item.text.trim()||item.text.length>2000)return null;
  seen.add(item.key);options.push({key:item.key,text:item.text.trim()});
 }
 const answerKey=typeof payload.correct_option==="string"?payload.correct_option.trim().toUpperCase():"";
 if(!seen.has(answerKey))return null;
 const category=categoryFor(payload.subtest??payload.subject??payload.category??defaultCategory);
 return {id:payload.id,category,q:question,a:options.find(item=>item.key===answerKey).text,o:options.map(item=>item.text)};
}
export function buildAethelgardQuestionBank(rows,seed,limit=20,defaultCategory=""){
 if(typeof seed!=="string"||!seed.trim()||!Number.isInteger(limit)||limit<1||limit>100)return {};
 const normalized=(Array.isArray(rows)?rows:[]).map((row)=>normalizeAethelgardQuestion(row,defaultCategory)).filter(Boolean)
  .sort((a,b)=>hash(seed+":"+a.id)-hash(seed+":"+b.id)||a.id.localeCompare(b.id)).slice(0,limit);
 const bank={};
 for(const item of normalized){(bank[item.category]??=[]).push({q:item.q,a:item.a,o:item.o});}
 return bank;
}
