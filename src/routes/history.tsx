import { createFileRoute } from '@tanstack/react-router';
import { GiftHistory } from '@/components/gifter/history';
export const Route=createFileRoute('/history')({
 head:()=>({meta:[{title:'My private gift history | Gifter'},{name:'description',content:'Thoughtful wishes, meaningful gifts, and happy surprises with Gifter.'},{property:'og:title',content:'My private gift history | Gifter'},{property:'og:description',content:'A little thought. A lot of happiness. Plan your gifts with Gifter.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:GiftHistory,
});
