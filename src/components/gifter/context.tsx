import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { toast } from 'sonner';
import { seed, mockApi, type Store, type Action } from '@/lib/gifter';
type Context = { data:Store; who:string; switchAccount:(id:string)=>void; run:(action:Action,message?:string)=>Promise<boolean>; busy:boolean; ready:boolean; signedIn:boolean; signIn:()=>void; signOut:()=>void };
const GifterContext=createContext<Context|null>(null);
export function GifterProvider({children}:{children:ReactNode}){const [data,setData]=useState(seed);const [who,setWho]=useState('alex');const [busy,setBusy]=useState(false);const [ready,setReady]=useState(false);const [signedIn,setSignedIn]=useState(true);useEffect(()=>setReady(true),[]);async function run(action:Action,message='Saved successfully'){setBusy(true);try{const next=await mockApi.execute(data,who,action);setData(next);toast.success(message);return true;}catch(e){toast.error(e instanceof Error?e.message:'Something went wrong. Please try again.');return false;}finally{setBusy(false);}}return <GifterContext.Provider value={{data,who,switchAccount:setWho,run,busy,ready,signedIn,signIn:()=>setSignedIn(true),signOut:()=>setSignedIn(false)}}>{children}</GifterContext.Provider>;}
export function useGifter(){const c=useContext(GifterContext);if(!c)throw Error('Gifter provider missing');return c;}
