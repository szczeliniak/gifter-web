import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/gifter/dashboard';
export const Route=createFileRoute('/')({
 head:()=>({meta:[{title:'Your little corner of giving | Gifter'},{name:'description',content:'Thoughtful wishes, meaningful gifts, and happy surprises with Gifter.'},{property:'og:title',content:'Your little corner of giving | Gifter'},{property:'og:description',content:'A little thought. A lot of happiness. Plan your gifts with Gifter.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Dashboard,
});
