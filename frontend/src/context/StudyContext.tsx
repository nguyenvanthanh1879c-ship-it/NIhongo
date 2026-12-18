import React,{createContext,useContext,useState,useEffect,useRef,ReactNode} from 'react';
import {useAuth} from './AuthContext';
export type StudyEvent={id:string;kind:'activity'|'word'|'quiz'|'grammar';title:string;at:string;wordId?:number;rating?:'memorized'|'hard'|'learning';correct?:number;total?:number};
type EventInput=Omit<StudyEvent,'id'|'at'>;
const Context=createContext<{events:StudyEvent[];record:(e:EventInput)=>void}|undefined>(undefined);
export const dayKey=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function read(key:string):StudyEvent[]{try{const data=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(data)?data:[];}catch{return [];}}
export const StudyProvider:React.FC<{children:ReactNode}>=({children})=>{
 const {user}=useAuth();const key=`nq_study_v2:${user?`${localStorage.getItem('nihongo_quest_token')?'db':'demo'}:${user.id}`:'guest'}`;
 return <StudySession key={key} storageKey={key}>{children}</StudySession>;
};
const StudySession:React.FC<{storageKey:string;children:ReactNode}>=({storageKey,children})=>{
 const [events,setEvents]=useState(()=>read(storageKey));const latest=useRef(events);const active=useRef(true);
 useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
 const record=(e:EventInput)=>{if(!active.current)return;const entry:StudyEvent={...e,id:globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`,at:new Date().toISOString()};const next=[entry,...latest.current].slice(0,5000);latest.current=next;setEvents(next);try{localStorage.setItem(storageKey,JSON.stringify(next));}catch{}};
 return <Context.Provider value={{events,record}}>{children}</Context.Provider>;
};
export const useStudy=()=>{const c=useContext(Context);if(!c)throw new Error('StudyProvider required');return c;};
export function summarize(events:StudyEvent[]){
 const words=new Map<number,StudyEvent>();for(const e of [...events].reverse())if(e.kind==='word'&&e.wordId!==undefined)words.set(e.wordId,e);
 const quizzes=events.filter(e=>e.kind==='quiz');const correct=quizzes.reduce((s,e)=>s+(e.correct||0),0),total=quizzes.reduce((s,e)=>s+(e.total||0),0);
 const today=dayKey(new Date());const todayWords=new Set(events.filter(e=>e.kind==='word'&&dayKey(new Date(e.at))===today).map(e=>e.wordId)).size;
 const days=new Set(events.map(e=>dayKey(new Date(e.at))));let streak=0;const d=new Date();if(!days.has(dayKey(d)))d.setDate(d.getDate()-1);while(days.has(dayKey(d))){streak++;d.setDate(d.getDate()-1);}
 return {words:words.size,memorized:[...words.values()].filter(e=>e.rating==='memorized').length,quizzes:quizzes.length,accuracy:total?Math.round(correct/total*100):null,todayWords,streak,grammar:events.filter(e=>e.kind==='grammar').length};
}
