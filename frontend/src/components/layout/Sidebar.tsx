import React from 'react';
import { Home, Type, PenTool, Languages, BookOpen, BookmarkCheck, Gamepad2, User, ShieldCheck, ArrowLeftRight, GraduationCap, ClipboardCheck, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
export type NavTab = 'home'|'alphabet'|'kanji'|'dict'|'translate'|'grammar'|'quiz'|'flashcards'|'notebook'|'games'|'profile'|'admin';
export const navGroups: {title:string;items:{id:NavTab;label:string;icon:React.ElementType}[]}[] = [
 {title:'',items:[{id:'home',label:'Trang chủ',icon:Home}]},
 {title:'Học tiếng Nhật',items:[{id:'alphabet',label:'Bảng chữ cái',icon:Type},{id:'kanji',label:'Kanji',icon:PenTool},{id:'grammar',label:'Ngữ pháp',icon:GraduationCap}]},
 {title:'Luyện tập',items:[{id:'flashcards',label:'Flashcard',icon:BookOpen},{id:'notebook',label:'Sổ tay',icon:BookmarkCheck},{id:'quiz',label:'Trắc nghiệm',icon:ClipboardCheck},{id:'games',label:'Mini-game',icon:Gamepad2}]},
 {title:'Công cụ',items:[{id:'dict',label:'Từ điển',icon:Languages},{id:'translate',label:'Dịch thuật',icon:ArrowLeftRight}]},
 {title:'Tài khoản',items:[{id:'profile',label:'Trang cá nhân',icon:User}]}
];
export const Sidebar: React.FC<{currentTab:NavTab;onSelectTab:(t:NavTab)=>void;mobile?:boolean;onClose?:()=>void}> = ({currentTab,onSelectTab,mobile,onClose})=>{
 const {isAdmin}=useAuth();
 const groups = isAdmin ? [...navGroups,{title:'Quản lý',items:[{id:'admin' as NavTab,label:'Quản trị',icon:ShieldCheck}]}] : navGroups;
 return <aside className={`nq-sidebar ${mobile?'nq-sidebar-mobile':'hidden md:flex'}`}><div className="nq-brand"><button className="nq-brand-link" onClick={()=>onSelectTab('home')}><span className="nq-logo" lang="ja">日</span><span><strong>Nihongo Quest</strong><small>日本語を学ぶ · Học tiếng Nhật</small></span></button>{mobile&&<button aria-label="Đóng menu" onClick={onClose}><X size={20}/></button>}</div><nav aria-label="Điều hướng chính" className="nq-nav">{groups.map((group,i)=><div className="nq-nav-group" key={i}>{group.title&&<p>{group.title}</p>}{group.items.map(({id,label,icon:Icon})=><button key={id} aria-current={currentTab===id?'page':undefined} className={currentTab===id?'active':''} onClick={()=>onSelectTab(id)}><Icon size={19} strokeWidth={1.7}/><span>{label}</span></button>)}</div>)}</nav><div className="nq-side-footer">Nihongo Quest <span>Supabase V6</span></div></aside>;
};
