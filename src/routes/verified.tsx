import {createFileRoute} from '@tanstack/react-router';
import {Account} from '@/components/gifter/account';
export const Route=createFileRoute('/verified')({head:()=>({meta:[{title:'You’re all set | Gifter'},{name:'description',content:'Explore Gifter with mock accounts. No real authentication is used.'},{property:'og:title',content:'You’re all set | Gifter'},{property:'og:description',content:'Your people. Your wishes. Your little surprises.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Screen});
function Screen(){return <Account mode="verified"/>;}
