import React, {createContext,useContext,useState,useCallback,useRef,useEffect,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {CheckCircle2,AlertCircle,Info,X} from 'lucide-react';
type ToastType='success'|'error'|'info';
type ToastItem={id:number;message:string;type:ToastType};
const ToastContext=createContext<{showToast:(message:string,type?:ToastType)=>void;clearToasts:()=>void}|undefined>(undefined);
export const ToastProvider:React.FC<{children:ReactNode}>=({children})=>{
 const [toasts,setToasts]=useState<ToastItem[]>([]);const serial=useRef(0);const timers=useRef(new Map<number,ReturnType<typeof setTimeout>>());
 const removeToast=useCallback((id:number)=>{const timer=timers.current.get(id);if(timer!==undefined)clearTimeout(timer);timers.current.delete(id);setToasts(prev=>prev.filter(t=>t.id!==id));},[]);
 const clearToasts=useCallback(()=>{timers.current.forEach(t=>clearTimeout(t));timers.current.clear();setToasts([]);},[]);
 const showToast=useCallback((message:string,type:ToastType='success')=>{const id=++serial.current;setToasts(prev=>[...prev,{id,message,type}].slice(-3));timers.current.set(id,setTimeout(()=>removeToast(id),4000));},[removeToast]);
 useEffect(()=>()=>{timers.current.forEach(t=>clearTimeout(t));timers.current.clear();},[]);
 return <ToastContext.Provider value={{showToast,clearToasts}}>{children}{createPortal(<section className="nq-toast-stack" aria-label="Thông báo" aria-live="polite">{toasts.length>1&&<button type="button" className="nq-toast-clear" onClick={clearToasts}>Đóng tất cả</button>}{toasts.map(t=>{const Icon=t.type==='success'?CheckCircle2:t.type==='error'?AlertCircle:Info;return <div key={t.id} className={'nq-toast '+t.type}><Icon size={20}/><span>{t.message}</span><button type="button" aria-label="Đóng thông báo" onClick={()=>removeToast(t.id)}><X size={18}/></button></div>;})}</section>,document.body)}</ToastContext.Provider>;
};
export const useToast=()=>{const c=useContext(ToastContext);if(!c)throw new Error('ToastProvider required');return c;};
