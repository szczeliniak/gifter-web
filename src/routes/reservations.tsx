import { createFileRoute } from '@tanstack/react-router';
import { Reservations } from '@/components/gifter/reservations';
export const Route=createFileRoute('/reservations')({
 head:()=>({meta:[{title:'My reservations | Gifter'},{name:'description',content:'Thoughtful wishes, meaningful gifts, and happy surprises with Gifter.'},{property:'og:title',content:'My reservations | Gifter'},{property:'og:description',content:'A little thought. A lot of happiness. Plan your gifts with Gifter.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Reservations,
});
