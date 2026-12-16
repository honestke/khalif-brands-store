'use client';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { products } from '@/lib/products';
import { useCart } from './cart-provider';

export function ProductCarousel({ offset = 0 }: { offset?: number }) {
  const { add } = useCart();
  const rail = useRef<HTMLDivElement>(null);
  const items = products.slice(offset, offset + 8);

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const timer = window.setInterval(() => {
      const limit = element.scrollWidth - element.clientWidth;
      element.scrollTo({ left: element.scrollLeft >= limit - 8 ? 0 : element.scrollLeft + 280, behavior: 'smooth' });
    }, 3500);
    return () => window.clearInterval(timer);
  }, []);

  return <div className="carousel-rail" ref={rail} aria-label="Featured products">{items.map(product => <article className="carousel-product" key={product.id}><div className="carousel-image"><Image src={product.image} alt={product.name} fill sizes="(max-width: 700px) 78vw, 280px"/>{product.badge && <small>{product.badge}</small>}</div><p className="eyebrow">{product.category}</p><h3>{product.name}</h3><div className="carousel-buy"><strong>KES {product.price.toLocaleString()}</strong><button onClick={() => add(product)}>Add</button></div></article>)}</div>;
}
