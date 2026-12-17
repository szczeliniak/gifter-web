import { createFileRoute } from '@tanstack/react-router';
import { Wishlist } from '@/components/gifter/wishlist';
export const Route=createFileRoute('/wishlist')({
 head:()=>({meta:[{title:'My wishlist | Gifter'},{name:'description',content:'Thoughtful wishes, meaningful gifts, and happy surprises with Gifter.'},{property:'og:title',content:'My wishlist | Gifter'},{property:'og:description',content:'A little thought. A lot of happiness. Plan your gifts with Gifter.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Wishlist,
});
