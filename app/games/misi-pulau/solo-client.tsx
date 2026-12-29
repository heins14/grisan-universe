"use client";
import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {createClient} from "@/lib/supabase/client";
import MisiPulauGameView from "./game-view";
import {activateMissionQuestion,advanceMissionActivity,answerMissionQuestion,applyTkaMissionQuestionPack,createMissionActivitySnapshot,createMissionRun,dismissMissionQuestion,finishMissionRun,restoreMissionActivitySnapshot,type MissionRun} from "../../../lib/games/misi-pulau-free-roam.mjs";
import {shouldQueueMissionResultSave} from "../../../lib/games/misi-pulau-result-save.mjs";
import type {AvatarConfig} from "../../components/avatar-model";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Checkpoint={version:2;matchId:string;position:{x:number;z:number;rotation:number};completedQuestionIds:string[];wrongAnswers:number;startedAt:number};
async function withTimeout<T>(request:PromiseLike<T>,ms:number):Promise<T|null>{return Promise.race([Promise.resolve(request),new Promise<null>(resolve=>window.setTimeout(()=>resolve(null),ms))]);}
function restore(saved:unknown,playerId:string):MissionRun|null{
 if(!saved||typeof saved!=="object")return null;const c=saved as Partial<Checkpoint>;
 if(c.version!==2||typeof c.matchId!=="string"||!UUID.test(c.matchId)||!Number.isFinite(c.startedAt)||!c.position||![c.position.x,c.position.z,c.position.rotation].every(Number.isFinite)||Math.hypot(c.position.x!,c.position.z!)>30||Math.abs(c.position.rotation!)>7||!Array.isArray(c.completedQuestionIds)||c.completedQuestionIds.length>20||c.completedQuestionIds.some(id=>typeof id!=="string"||!/^soal-(0[1-9]|1[0-9]|20)$/.test(id))||new Set(c.completedQuestionIds).size!==c.completedQuestionIds.length||!Number.isInteger(c.wrongAnswers)||c.wrongAnswers!<0||c.wrongAnswers!>1000)return null;
 const run=createMissionRun(c.matchId,playerId,c.startedAt!);run.position={...c.position};run.completedQuestionIds=[...c.completedQuestionIds];run.completedActivityStages=[];run.collectedActivityItems=[];run.activityGateProgress=0;run.wrongAnswers=c.wrongAnswers!;return run;
}
function restoreLocal(saved:unknown,playerId:string):MissionRun|null{
 if(!saved||typeof saved!=="object")return null;
 const value=saved as {version?:number;run?:Partial<MissionRun>};
 const data=value.run;
 if(value.version!==1||!data||data.playerId!==playerId||data.status!=="playing"||!Array.isArray(data.questions)||data.questions.length!==20)return null;
 const base=restore({version:2,matchId:data.matchId,position:data.position,completedQuestionIds:data.completedQuestionIds,wrongAnswers:data.wrongAnswers,startedAt:data.startedAt},playerId);
 if(!base)return null;
 const validQuestion=(q:MissionRun["questions"][number],index:number)=>{
  if(!q||q.id!=="soal-"+(index+1)||!Number.isFinite(q.x)||!Number.isFinite(q.z)||q.x!==base.questions[index].x||q.z!==base.questions[index].z||typeof q.question!=="string"||q.question.length===0||q.question.length>8000)return false;
  if(q.source==="tka")return Array.isArray(q.options)&&q.options.length>=2&&q.options.length<=6&&q.options.every(option=>typeof option==="string"&&option.length>0&&option.length<=2000)&&Number.isInteger(q.answerIndex)&&q.answerIndex!>=0&&q.answerIndex!<q.options.length&&typeof q.sourceQuestionId==="string"&&UUID.test(q.sourceQuestionId);
  return q.source===undefined&&Number.isInteger(q.answer)&&q.answer!>=0&&q.answer!<=100;
 };
 if(data.questions.some((q,index)=>!validQuestion(q as MissionRun["questions"][number],index)))return null;
 const next={...base,questions:data.questions as MissionRun["questions"],questionPackageId:typeof data.questionPackageId==="string"?data.questionPackageId:undefined};
 return restoreMissionActivitySnapshot(next,{version:1,matchId:next.matchId,playerId:next.playerId,startedAt:next.startedAt,completedActivityStages:Array.isArray(data.completedActivityStages)?data.completedActivityStages:[],collectedActivityItems:Array.isArray(data.collectedActivityItems)?data.collectedActivityItems:[],activityGateProgress:Number.isInteger(data.activityGateProgress)?data.activityGateProgress:0});
}
export default function MisiPulauSoloClient(){
 const supabase=useMemo(()=>createClient(),[]);const [playerId,setPlayerId]=useState("");const [playerName,setPlayerName]=useState("Penjelajah");const [avatarKey,setAvatarKey]=useState("explorer-01");const [avatarConfig,setAvatarConfig]=useState<AvatarConfig|undefined>();
 const [run,setRun]=useState<MissionRun|null>(null);const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [resultSaved,setResultSaved]=useState(false);const [resultPoints,setResultPoints]=useState(0);const [resultError,setResultError]=useState("");const [answerFeedback,setAnswerFeedback]=useState("");const [questionNotice,setQuestionNotice]=useState("");const [startupError,setStartupError]=useState("");
 const runRef=useRef<MissionRun|null>(null);const activitySnapshotKey=useRef("");const alive=useRef(true);const resultBusy=useRef(false);const savedRun=useRef("");
 const rpc=(supabase as unknown as {rpc:(name:string,args?:Record<string,unknown>)=>PromiseLike<{data:unknown;error:{message:string}|null}>}).rpc.bind(supabase);
 const commit=useCallback((next:MissionRun)=>{runRef.current=next;setRun(next);},[]);
 const attachQuestionPack=useCallback(async(current:MissionRun)=>{
  const requestResult=await withTimeout(supabase.functions.invoke("universe-games",{body:{action:"misi-pulau-question-pack",runId:current.matchId}}),2500);
  if(!requestResult)return {run:current,notice:"Koneksi paket soal lambat. Misi langsung memakai soal bawaan."};
  const {data,error}=requestResult;
  if(!error&&data?.mode==="unavailable")throw new Error(data.notice||"Misi Pulau sedang tidak tersedia untuk petualangan baru.");
  if(error||data?.error)return {run:current,notice:"Paket soal TKA belum dapat dimuat. Misi tetap memakai soal bawaan."};
  const packResponse=data as {mode?:string;packageId?:string;packageTitle?:string;questions?:{sourceQuestionId:string;question:string;options:string[];answerIndex:number;explanation:string}[];notice?:string};
  if(packResponse.mode==="tka"&&packResponse.packageId&&Array.isArray(packResponse.questions)&&packResponse.questions.length){
   return {run:applyTkaMissionQuestionPack(current,packResponse.packageId,packResponse.questions),notice:"Paket TKA aktif: "+(packResponse.packageTitle??"Paket pilihan admin")+" · "+packResponse.questions.length+" soal pilihan ganda; sisanya memakai soal bawaan."};
  }
  return {run:current,notice:packResponse.notice??""};
 },[supabase]);

 const saveResult=useCallback(async()=>{const current=runRef.current;if(!current||current.status!=="won"||savedRun.current===current.matchId||resultBusy.current)return;resultBusy.current=true;setSaving(true);setResultError("");try{const {data,error}=await rpc("record_misi_pulau_result",{p_run_id:current.matchId,p_elapsed_ms:current.elapsedMs,p_correct_count:current.completedQuestionIds.length,p_total_questions:current.questions.length,p_wrong_answers:current.wrongAnswers,p_mode:"solo"});if(error)throw error;const response=data as {pointsAwarded?:number}|null;savedRun.current=current.matchId;if(alive.current&&runRef.current?.matchId===current.matchId){setResultSaved(true);setResultPoints(Number(response?.pointsAwarded??current.points));}}catch{if(alive.current&&runRef.current?.matchId===current.matchId)setResultError("Hasil belum tersimpan. Tekan COBA SIMPAN LAGI; petualangan tidak perlu diulang.");}finally{resultBusy.current=false;if(alive.current)setSaving(false);if(alive.current&&shouldQueueMissionResultSave(runRef.current,current.matchId,savedRun.current)){void Promise.resolve().then(()=>saveResult());}}},[supabase]);
 useEffect(()=>{alive.current=true;let active=true;const init=async()=>{try{const {data:sessionData,error:authError}=await supabase.auth.getSession();const user=sessionData.session?.user;if(authError||!user)throw new Error("Silakan masuk ke akun pemain untuk menyimpan hasil.");if(!active)return;setPlayerId(user.id);const profileResult=await withTimeout(supabase.from("game_profiles").select("display_name,avatar_key,avatar_config").eq("id",user.id).maybeSingle(),2000);if(!active)return;const profile=profileResult?.data;setPlayerName(profile?.display_name||"Penjelajah");setAvatarKey(profile?.avatar_key||"explorer-01");setAvatarConfig(profile?.avatar_config as AvatarConfig|undefined);let current:MissionRun|null=null;try{current=restoreLocal(JSON.parse(localStorage.getItem("misi-pulau-solo:"+user.id+":latest")||"null"),user.id);}catch{}const isNewRun=!current;if(!current)current=createMissionRun(crypto.randomUUID(),user.id,Date.now());activitySnapshotKey.current="misi-pulau-solo:"+user.id+":"+current.matchId;if(!isNewRun){try{const raw=sessionStorage.getItem(activitySnapshotKey.current);if(raw)current=restoreMissionActivitySnapshot(current,JSON.parse(raw));}catch{}}else{try{sessionStorage.removeItem(activitySnapshotKey.current);}catch{}}const prepared=current.questionPackageId?{run:current,notice:"Paket soal yang tersimpan dipulihkan."}:await attachQuestionPack(current);current=prepared.run;if(!active)return;setQuestionNotice(prepared.notice);commit(current);if(isNewRun){try{localStorage.setItem("misi-pulau-solo:"+user.id+":latest",JSON.stringify({version:1,run:current}));}catch{}}}catch(e){if(active)setStartupError(e instanceof Error?e.message:"Misi Pulau belum dapat dimuat.");}finally{if(active)setLoading(false);}};void init();return()=>{active=false;alive.current=false;};},[supabase,commit,attachQuestionPack]);
 useEffect(()=>{if(run?.status==="won")void saveResult();},[run?.status,saveResult]);
 const onPosition=(position:{x:number;z:number;rotation:number})=>{const current=runRef.current;if(current&&current.status==="playing")commit({...current,position});};
 const onCheckpoint=(questionId:string)=>{const current=runRef.current;if(!current||current.status!=="playing")return;const result=activateMissionQuestion(current,questionId);if(result.ok){setAnswerFeedback("");commit(result.run);}};const onDismissQuestion=()=>{const current=runRef.current;if(!current||current.status!=="playing")return;commit(dismissMissionQuestion(current));setAnswerFeedback("Soal ditunda. Kamu bisa menjelajah ke checkpoint lain dan kembali lagi.");};
 const onActivityStep=(itemId:string)=>{const current=runRef.current;if(!current||current.status!=="playing")return;const result=advanceMissionActivity(current,itemId);if(!result.ok)return;commit(result.run);try{localStorage.setItem("misi-pulau-solo:"+current.playerId+":latest",JSON.stringify({version:1,run:result.run}));const snapshot=createMissionActivitySnapshot(result.run);if(snapshot&&activitySnapshotKey.current)sessionStorage.setItem(activitySnapshotKey.current,JSON.stringify(snapshot));}catch{}if(result.completed)setAnswerFeedback("Hebat! Aktivitas selesai. Petualangan berlanjut.");};
 const onAnswer=(value:number)=>{
  const current=runRef.current;if(!current)return;
  const question=current.questions.find(item=>item.id===current.activeQuestionId);if(!question)return;
  const result=answerMissionQuestion(current,value);if(!result.ok)return;
  commit(result.run);try{localStorage.setItem("misi-pulau-solo:"+current.playerId+":latest",JSON.stringify({version:1,run:result.run}));}catch{}
  if(question.source==="tka"){
   const key=String.fromCharCode(65+(question.answerIndex??0));
   const explanation=question.explanation? " "+question.explanation:"";
   setAnswerFeedback(result.correct?"Benar! Kunci: "+key+"."+explanation:"Belum tepat. Kunci: "+key+"."+explanation);
  }else setAnswerFeedback(result.correct?"Benar! Kristal berhasil dikumpulkan.":"Belum tepat. Coba hitung lagi.");
  
 };
 const onFinish=()=>{const current=runRef.current;if(!current||current.status!=="playing")return;const result=finishMissionRun(current,Math.max(1000,Date.now()-current.startedAt));if(result.ok){commit(result.run);}};
 const onPauseSave=(elapsedMs:number)=>{const current=runRef.current;if(!current||current.status!=="playing")return;const pausedRun={...current,startedAt:Date.now()-Math.max(0,elapsedMs)};commit(pausedRun);try{localStorage.setItem("misi-pulau-solo:"+current.playerId+":latest",JSON.stringify({version:1,run:pausedRun}));}catch{}};
 const retrySave=()=>{savedRun.current="";void saveResult();};const newJourney=()=>{if(!playerId)return;try{if(activitySnapshotKey.current)sessionStorage.removeItem(activitySnapshotKey.current);}catch{}setResultSaved(false);setResultPoints(0);setResultError("");setAnswerFeedback("");savedRun.current="";void (async()=>{const fresh=createMissionRun(crypto.randomUUID(),playerId,Date.now());activitySnapshotKey.current="misi-pulau-solo:"+playerId+":"+fresh.matchId;const prepared=await attachQuestionPack(fresh);setQuestionNotice(prepared.notice);commit(prepared.run);try{localStorage.setItem("misi-pulau-solo:"+playerId+":latest",JSON.stringify({version:1,run:prepared.run}));}catch{}})();}; 
 const current=run;const active=Boolean(current?.activeQuestionId);
 return <>{loading||!current?<div className="misi-pulau-loading">{startupError||"Menyiapkan dunia pulau…"}</div>:<MisiPulauGameView run={current} playerId={playerId} playerName={playerName} avatarKey={avatarKey} avatarConfig={avatarConfig} disabled={loading||active||current.status!=="playing"} saving={saving} resultSaved={resultSaved} resultPoints={resultPoints} resultError={resultError} answerFeedback={answerFeedback} answerPending={false} questionNotice={questionNotice} backHref="/games" onPosition={onPosition} onCheckpoint={onCheckpoint} onDismissQuestion={onDismissQuestion} onActivityStep={onActivityStep} onAnswer={onAnswer} onFinish={onFinish} onRetrySave={retrySave} onNewJourney={newJourney} onPauseSave={onPauseSave}/>}</>;
}
