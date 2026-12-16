import { sportsProducts } from './products-sports';
export type Product = { id: string; name: string; price: number; category: string; image: string; description: string; badge?: string };
export const categories = ['Custom branding & merchandise', 'Graphic design & advertising', 'Printing services', 'Personalized gifts & printing', 'Jewelry & engraving', 'Phone accessories', 'Jerseys & sportswear', 'Sports equipment'];
export const categoryImages: Record<string, string> = {
  'Custom branding & merchandise': 'https://images.openai.com/static-rsc-4/zryPzwsxGPTIWNyb8HhZQZyqRYFjiR4xV3V230jkyahdzVqK2Wipo-iQwDBEFiNrK_diiEXYoHaiTdPBpkGBbkF44G6lu9--3PVYaXqLMBI8NPoeZZYBdpy54aSVn9e0da7nh2HR9cNIYKEjkgCFsVgYN_oDgmGPszJ_0TtJF6Y?purpose=inline',
  'Graphic design & advertising': 'https://images.openai.com/static-rsc-4/2tfJOw36zRwKaUhqnntCXWyQVOXveH8EZLQAo3qM-f_K3w1PVZyMfnNT3jy8EZNe95zx-CXvw8NwOKNycewi1LpIFYrP4x9C5GIeAk-_33_XodiwfNJz30hc0t8_KiuzJ_bqkfxBZL41SIUEzPelBpFI6UFG6YRrfjMzfnkGwEg?purpose=inline',
  'Printing services': 'https://images.openai.com/static-rsc-4/E0Wn2oTb0dAS9CMMiS9zFBXy_BDUSHlCeB9usua6T_ksgn2RJgtVDdlIOwHuDPtPD_O-13YWh8mOtQhfvfIRoxbhB_mVKUGVh9EVWbXEMUWR-6_txfhdMwYi_KmX1YHqI5UtjzCyZodxnIkVuKVu_nUec5co_a9c6Zz5FyWIfjo?purpose=inline',
  'Personalized gifts & printing': 'https://images.openai.com/static-rsc-4/HHiXMMQyZxEj5u3B63JQ8_xEibjOH1Y5z_4UTxOsRFcn_27f4E02dzLlrqj5C8rrOAGbRhNLeGsKSvIe_XPS2kPz-EtXxOA0JFZeBFC9VrUESoA3bSC3SFPvYCItm2RnvXBRxeTQ6k9GVE7Se0Kvh1QmmBKHTBtErFR0lJnB5-c?purpose=inline',
  'Jewelry & engraving': 'https://images.openai.com/static-rsc-4/pdWZr_9zd6oUmaRrweO834Yo5baY4o7sc7F7XxTU3jI_H1XtNOGej5OanJkfvA3j8ITveQygd1u241wnF5KNMUOIwq86e-CrkJ529HYheuZQ32TMuQGI4AWGZspODLiu8TzSBFU1m-k7EaFVZ3I9_WXA6at-Yq8N8aFChZK_pU8?purpose=inline',
  'Phone accessories': 'https://images.openai.com/static-rsc-4/E0xVfRhMBvNtRPHCpzcex5Uf1ZqgY8rFsDMc2P_Xb5gpZiKp3plE91kU_fnjAumyIK7IcsIGUPD-cid99ZOzYLjtbutYfzeJil2tXDfcQYu1g_cmdy_U9UmOyE6RQ6CmZRmQVDsxcG2uyE7F3RjXc7PI3ncxFrufwk2iOJpVlvA?purpose=inline',
  'Jerseys & sportswear': 'https://images.openai.com/static-rsc-4/dUueoeUuY17nUZN3uBJv5H_2lWhP8IZVnGgnVQMuANGHtoGPmBxB13VX8LwY1uP8j0JrmxIIOBulCrpZaYReKQiQj_zD43P83P9dazxYPWi5olq09YqdqJGwuBd6h4wKSxaM99qro8F5UojApWADXsTtLwA3YxZLI9VUlAGNF0Q?purpose=inline',
  'Sports equipment': 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=900&q=80'
};
export const categoryDescriptions: Record<string, string> = {
  'Custom branding & merchandise': 'Branded clothing, promotional products, corporate gifts and business merchandise that carry your identity.',
  'Graphic design & advertising': 'Billboards, banners, posters, logos, advertisements and polished social media graphics for your business.',
  'Printing services': 'Professional A4 and A3 prints, flyers, business cards, certificates, invitations, labels and large-format work.',
  'Personalized gifts & printing': 'Customized mugs, cups, plates, photo gifts and thoughtful products for every occasion.',
  'Jewelry & engraving': 'Personalized necklaces, bracelets, rings and precision name engraving.',
  'Phone accessories': 'Phone covers, chargers, cables, earphones, protectors and stands.',
  'Jerseys & sportswear': 'Football jerseys, training wear, club kits and custom sportswear.',
  'Sports equipment': 'Footballs, training equipment, fitness accessories and sporting essentials.'
};
export const products: Product[] = [
  { id:'tee-1', name:'Signature Custom Tee', price:1500, category:categories[0], image:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80', description:'Premium cotton, printed with your identity.', badge:'Customisable' },
  { id:'design-1', name:'Business Branding Package', price:6500, category:categories[1], image:'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=900&q=80', description:'A cohesive identity for your growing business.', badge:'New' },
  { id:'print-1', name:'Premium Business Cards', price:1800, category:categories[2], image:'https://images.unsplash.com/photo-1542744094-24638eff58bb?auto=format&fit=crop&w=900&q=80', description:'Quality printed cards that leave a lasting impression.' },
  { id:'mug-1', name:'Branded Ceramic Mug', price:900, category:categories[3], image:'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80', description:'A polished gift that gets used every day.' },
  { id:'jewelry-1', name:'Engraved Gold Pendant', price:3900, category:categories[4], image:'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80', description:'Personal engraving on a timeless piece.' },
  { id:'cover-1', name:'Personalised Phone Cover', price:1200, category:categories[5], image:'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=900&q=80', description:'A durable, made-for-you phone cover.' },
  { id:'jersey-1', name:'Elite Football Jersey', price:2800, category:categories[6], image:'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=900&q=80', description:'Breathable match-day jersey, ready for team customisation.', badge:'Best seller' },
  { id:'kit-1', name:'Training Essentials Kit', price:4500, category:categories[7], image:'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=900&q=80', description:'Everything needed for focused sessions.' }
];
products.push(...sportsProducts);
