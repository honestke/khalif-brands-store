'use client';
import Link from 'next/link'; import { useCart } from './cart-provider';
export function SiteHeader(){ const {items}=useCart(); return <header><Link className="logo" href="/">KHALIF <i>BRANDS</i></Link><nav><Link href="/catalog">Shop</Link><a href="https://wa.me/254718880567">WhatsApp</a><Link href="/admin">Admin</Link><Link className="cart" href="/cart">Bag <span>{items.reduce((total,item)=>total+item.quantity,0)}</span></Link></nav></header> }
