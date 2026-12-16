'use client';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Product } from '@/lib/products';
type CartItem = Product & { quantity: number };
const CartContext = createContext<{items: CartItem[]; add: (product: Product) => void; remove: (id: string) => void; total: number}>({ items:[], add:()=>{}, remove:()=>{}, total:0 });
export function CartProvider({ children }: { children: React.ReactNode }) { const [items,setItems]=useState<CartItem[]>([]); useEffect(()=>{const saved=localStorage.getItem('khalif-cart');if(saved)setItems(JSON.parse(saved));},[]); useEffect(()=>localStorage.setItem('khalif-cart',JSON.stringify(items)),[items]); const value=useMemo(()=>({items,add:(product:Product)=>setItems(current=>{const match=current.find(item=>item.id===product.id);return match?current.map(item=>item.id===product.id?{...item,quantity:item.quantity+1}:item):[...current,{...product,quantity:1}]}),remove:(id:string)=>setItems(current=>current.filter(item=>item.id!==id)),total:items.reduce((sum,item)=>sum+item.price*item.quantity,0)}),[items]); return <CartContext.Provider value={value}>{children}</CartContext.Provider>; }
export const useCart = () => useContext(CartContext);
