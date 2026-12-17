import { createFileRoute } from '@tanstack/react-router';
import { Friends } from '@/components/gifter/friends';
export const Route=createFileRoute('/friends')({
 head:()=>({meta:[{title:'Your friends | Gifter'},{name:'description',content:'Thoughtful wishes, meaningful gifts, and happy surprises with Gifter.'},{property:'og:title',content:'Your friends | Gifter'},{property:'og:description',content:'A little thought. A lot of happiness. Plan your gifts with Gifter.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Friends,
});
