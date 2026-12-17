import type { ReactNode } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Gift, Plus, ArrowUpRight, Heart } from 'lucide-react';
import type { User } from '@/lib/gifter';
export function Avatar({user,large=false}:{user:User;large?:boolean}){return <span className={`avatar ${user.color} ${large?'large':''}`}>{user.initials}</span>;}
export function Modal({title,description,open,onClose,children}:{title:string;description:string;open:boolean;onClose:()=>void;children:ReactNode}){return <Dialog open={open} onOpenChange={v=>!v&&onClose()}><DialogContent className="gifter-dialog"><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription>{children}</DialogContent></Dialog>;}
export function PageHeading({eyebrow,title,description,children}:{eyebrow?:string;title:string;description:string;children?:ReactNode}){return <div className="page-heading"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1><p>{description}</p></div><div>{children}</div></div>;}
export function Empty({title,description,children}:{title:string;description:string;children?:ReactNode}){return <div className="empty"><Gift size={32}/><h3>{title}</h3><p>{description}</p>{children}</div>;}
export function GiftIllustration(){return <div className="gift-art" aria-hidden="true"><span className="spark spark-one">✧</span><span className="spark spark-two">✦</span><span className="spark spark-three">✧</span><div className="gift-shadow"/><div className="gift-box"><div className="gift-lid"/><div className="gift-ribbon"/><div className="gift-bow bow-left"/><div className="gift-bow bow-right"/><Heart className="gift-tag" size={22}/></div><div className="small-gift"><Gift size={68} strokeWidth={1.3}/></div></div>;}
export {Gift,Plus,ArrowUpRight};
