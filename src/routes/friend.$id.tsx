import { createFileRoute } from '@tanstack/react-router';
import { Wishlist } from '@/components/gifter/wishlist';
export const Route=createFileRoute('/friend/$id')({head:()=>({meta:[{title:'A friend’s wishlist | Gifter'},{name:'description',content:'Discover a friend’s wishes and plan a thoughtful surprise.'},{property:'og:title',content:'A friend’s wishlist | Gifter'},{property:'og:description',content:'Find something they’ll love. Keep the surprise all yours.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Friend});
function Friend(){const {id}=Route.useParams();return <Wishlist friendId={id}/>;}
