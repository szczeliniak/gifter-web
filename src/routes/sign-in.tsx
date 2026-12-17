import {createFileRoute} from '@tanstack/react-router';
import {Account} from '@/components/gifter/account';
export const Route=createFileRoute('/sign-in')({head:()=>({meta:[{title:'Welcome back | Gifter'},{name:'description',content:'Explore Gifter with mock accounts. No real authentication is used.'},{property:'og:title',content:'Welcome back | Gifter'},{property:'og:description',content:'Your people. Your wishes. Your little surprises.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Screen});
function Screen(){return <Account mode="sign-in"/>;}
