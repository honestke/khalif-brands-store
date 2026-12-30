/* Tables are created by the shop itself the first time it starts. Add changes as a new entry at the end. */
const sizes = (price: number) => JSON.stringify(["S", "M", "L", "XL", "XXL"].map((name) => ({ name, price })));

const cloth = (price: number) => JSON.stringify(["Black", "White"].flatMap((c) => ["S", "M", "L", "XL", "XXL"].map((s) => ({ name: `${c} ${s}`, price }))));

export const MIGRATIONS: string[] = [
`create table settings (key text primary key, value jsonb not null);
create table users (id serial primary key, email text not null unique, name text not null, password_hash text not null, created_at timestamptz not null default now());
create table sessions (token_hash text primary key, user_id int not null references users(id) on delete cascade, expires_at timestamptz not null);
create table rate_hits (key text not null, at timestamptz not null default now());
create index rate_hits_key on rate_hits (key, at);
create table categories (id serial primary key, name text not null, slug text not null unique, blurb text not null default '', art text not null default 'gift', sort int not null default 0);
create table products (
  id serial primary key, name text not null, slug text not null unique, description text not null default '',
  price int not null check (price >= 0), compare_at int, category_id int references categories(id) on delete set null,
  option_name text not null default '', options jsonb not null default '[]', personal text not null default '', photos jsonb not null default '[]',
  art text not null default 'gift', video_file text not null default '', stock int check (stock >= 0),
  active boolean not null default false, featured boolean not null default false, created_at timestamptz not null default now());
create table areas (id serial primary key, name text not null, fee int, pickup boolean not null default false, note text not null default '', active boolean not null default true, sort int not null default 0);
create table orders (
  id serial primary key, token text not null unique, name text not null, phone text not null, area text not null, pickup boolean not null default false,
  address text not null default '', note text not null default '', items jsonb not null, subtotal int not null, fee int,
  status text not null default 'new', paid boolean not null default false, says_paid_at timestamptz, admin_note text not null default '',
  created_at timestamptz not null default now());
create index orders_created on orders (created_at desc);
create table payments (
  id serial primary key, order_id int not null references orders(id) on delete cascade, secret_hash text not null unique, checkout_id text unique,
  phone text not null, amount int not null, received int, status text not null default 'pending', receipt text not null default '', message text not null default '',
  created_at timestamptz not null default now());
create index payments_order on payments (order_id, id desc);
create table quotes (
  id serial primary key, name text not null, phone text not null, service text not null, quantity text not null default '', needed_by text not null default '', details text not null,
  status text not null default 'new', admin_note text not null default '', created_at timestamptz not null default now());
insert into categories (name, slug, blurb, art, sort) values
  ('Custom branding', 'custom-branding', 'T-shirts, corporate gifts and promotional items', 'tee', 1),
  ('Jerseys and sportswear', 'jerseys-and-sportswear', 'Football jerseys, club kits and training wear', 'jersey', 2),
  ('Personalised gifts', 'personalised-gifts', 'Mugs, plates and photo gifts', 'mug', 3),
  ('Printing', 'printing', 'Flyers, business cards, stickers and labels', 'cards', 4),
  ('Graphic design', 'graphic-design', 'Logos, banners, posters and social media', 'design', 5),
  ('Jewellery and engraving', 'jewellery-and-engraving', 'Necklaces, bracelets and rings with a name', 'pendant', 6),
  ('Phone accessories', 'phone-accessories', 'Covers, chargers, earphones and protectors', 'cover', 7),
  ('Sports equipment', 'sports-equipment', 'Balls, gloves, boots and training gear', 'ball', 8);
insert into areas (name, fee, pickup, note, sort) values
  ('Pick it up', 0, true, 'In Nairobi. We agree the place and time with you on WhatsApp', 1),
  ('Deliver to me', null, false, 'We confirm the delivery fee with you before you pay', 2);
insert into products (name, slug, description, price, category_id, option_name, options, personal, art, active, featured, created_at) values
  ('Signature Custom Tee', 'signature-custom-tee', 'A cotton T-shirt printed with your name, words or logo.', 1500, 1, 'Size', '${sizes(1500)}', 'Words to print', 'tee', true, true, now()),
  ('Elite Football Jersey', 'elite-football-jersey', 'A breathable match-day jersey, ready for your team.', 2800, 2, 'Size', '${sizes(2800)}', 'Name and number', 'jersey', true, true, now() - interval '1 minute'),
  ('Branded Ceramic Mug', 'branded-ceramic-mug', 'A ceramic mug with your name, message or logo.', 900, 3, '', '[]', 'Name or message', 'mug', true, true, now() - interval '2 minutes'),
  ('Personalised Phone Cover', 'personalised-phone-cover', 'A phone cover made for you. Tell us your phone model in the order note.', 1200, 7, '', '[]', 'Name or words', 'cover', true, true, now() - interval '3 minutes'),
  ('Engraved Gold Pendant', 'engraved-gold-pendant', 'A pendant with a name or short message engraved on it.', 3900, 6, '', '[]', 'Name to engrave', 'pendant', true, true, now() - interval '4 minutes'),
  ('Premium Business Cards', 'premium-business-cards', 'Printed business cards. Send us your details or your own design on WhatsApp.', 1800, 4, '', '[]', 'Name on the card', 'cards', true, true, now() - interval '5 minutes'),
  ('Business Branding Package', 'business-branding-package', 'One matching look for your growing business. We agree the details with you first.', 6500, 5, '', '[]', 'Business name', 'design', true, true, now() - interval '6 minutes'),
  ('Custom Team Kit', 'custom-team-kit', 'Your club name, numbers and player details on a full kit. Price is for one kit.', 3200, 2, 'Size', '${sizes(3200)}', 'Team, name and number', 'jersey', true, true, now() - interval '7 minutes'),
  ('Training Essentials Kit', 'training-essentials-kit', 'The basics for a focused training session, in one set.', 4500, 8, '', '[]', '', 'kit', true, false, now() - interval '8 minutes'),
  ('Premier Club Home Jersey', 'premier-club-home-jersey', 'A breathable match-day football jersey.', 2800, 2, 'Size', '${sizes(2800)}', 'Name and number', 'jersey', true, false, now() - interval '9 minutes'),
  ('Spanish League Away Jersey', 'spanish-league-away-jersey', 'A sharp away jersey for match day.', 2800, 2, 'Size', '${sizes(2800)}', 'Name and number', 'jersey', true, false, now() - interval '10 minutes'),
  ('Italian League Jersey', 'italian-league-jersey', 'Classic football style with a modern fit.', 2800, 2, 'Size', '${sizes(2800)}', 'Name and number', 'jersey', true, false, now() - interval '11 minutes'),
  ('National Team Jersey', 'national-team-jersey', 'Show your colours on match day.', 3000, 2, 'Size', '${sizes(3000)}', 'Name and number', 'jersey', true, false, now() - interval '12 minutes'),
  ('Football Training Tracksuit', 'football-training-tracksuit', 'A comfortable training set for all conditions.', 5200, 2, 'Size', '${sizes(5200)}', '', 'track', true, false, now() - interval '13 minutes'),
  ('Team Travel Tracksuit', 'team-travel-tracksuit', 'A matching look for the whole squad.', 5900, 2, 'Size', '${sizes(5900)}', '', 'track', true, false, now() - interval '14 minutes'),
  ('Goalkeeper Grip Gloves', 'goalkeeper-grip-gloves', 'Good grip and hand protection in goal.', 2500, 8, '', '[]', '', 'gloves', true, false, now() - interval '15 minutes'),
  ('Junior Goalkeeper Gloves', 'junior-goalkeeper-gloves', 'A secure fit for young shot-stoppers.', 1800, 8, '', '[]', '', 'gloves', true, false, now() - interval '16 minutes'),
  ('Match Football', 'match-football', 'A strong ball for regular play.', 1900, 8, '', '[]', '', 'ball', true, false, now() - interval '17 minutes'),
  ('Training Football', 'training-football', 'For drills and daily practice.', 1500, 8, '', '[]', '', 'ball', true, false, now() - interval '18 minutes'),
  ('Agility Cone Set', 'agility-cone-set', 'Set up a fast training session anywhere.', 1200, 8, '', '[]', '', 'cones', true, false, now() - interval '19 minutes'),
  ('Team Training Bibs', 'team-training-bibs', 'High-visibility bibs for quick team drills.', 2200, 8, '', '[]', '', 'bib', true, false, now() - interval '20 minutes'),
  ('Football Boots', 'football-boots', 'Light boots for the pitch.', 4800, 8, '', '[]', 'Your shoe size', 'boots', true, false, now() - interval '21 minutes');
`,
`-- Real photos in place of drawings, and the Kenya jerseys. Photos the owner already added are left alone.
update products p set photos=v.photos::jsonb from (values
  ('signature-custom-tee', '["shop-eg-tee.webp"]'),
  ('elite-football-jersey', '["shop-eg-elite.webp"]'),
  ('branded-ceramic-mug', '["shop-eg-mug.webp"]'),
  ('personalised-phone-cover', '["shop-eg-cover.webp"]'),
  ('engraved-gold-pendant', '["shop-eg-pendant.webp","shop-eg-pendant-2.webp"]'),
  ('premium-business-cards', '["shop-eg-cards.webp"]'),
  ('business-branding-package', '["shop-eg-branding.webp"]'),
  ('custom-team-kit', '["shop-eg-kit.webp"]'),
  ('training-essentials-kit', '["shop-eg-training.webp"]'),
  ('premier-club-home-jersey', '["shop-eg-premier.webp"]'),
  ('spanish-league-away-jersey', '["shop-eg-spanish.webp"]'),
  ('italian-league-jersey', '["shop-eg-italian.webp"]'),
  ('national-team-jersey', '["shop-kenya-white.webp","shop-kenya-red.webp"]'),
  ('football-training-tracksuit', '["shop-track-black.webp"]'),
  ('team-travel-tracksuit', '["shop-track-red.webp"]'),
  ('goalkeeper-grip-gloves', '["shop-eg-gloves.webp"]'),
  ('junior-goalkeeper-gloves', '["shop-eg-junior.webp"]'),
  ('match-football', '["shop-eg-match.webp"]'),
  ('training-football', '["shop-eg-balls.webp"]'),
  ('agility-cone-set', '["shop-eg-cones.webp"]'),
  ('team-training-bibs', '["shop-eg-bibs.webp"]'),
  ('football-boots', '["shop-eg-boots.webp"]')
) v(slug, photos) where p.slug=v.slug and p.photos='[]'::jsonb;
update products set description='A Kenya jersey with animals, huts and acacia trees around the hem. Comes in white or red: tell us which in the order note.' where slug='national-team-jersey' and description='Show your colours on match day.';
update products set description=description || ' Black, with red, green and white.' where slug='football-training-tracksuit' and description='A comfortable training set for all conditions.';
update products set description=description || ' Kenya colours: red top, black trousers.' where slug='team-travel-tracksuit' and description='A matching look for the whole squad.';
insert into products (name, slug, description, price, category_id, option_name, options, photos, active, featured, created_at)
select v.name, v.slug, v.description, v.price, (select id from categories where slug='jerseys-and-sportswear'), 'Size', v.options::jsonb, v.photos::jsonb, true, v.featured, now() - v.n * interval '1 second' from (values
  ('Kenya Rugby Jersey, Maasai Shield', 'kenya-rugby-jersey-maasai-shield', 'A Kenya rugby supporter jersey with a V-neck and flags on the sleeves. Red, with Maasai shields down the sides.', 3000, '${sizes(3000)}', '["shop-rugby-shield.webp"]', true, 0),
  ('Kenya Jersey, 254 Ni Home, Black', 'kenya-jersey-254-ni-home-black', 'A Kenya jersey with the shield and spears on the chest and 254 Ni Home on the sleeve. Black pattern.', 1500, '${sizes(1500)}', '["shop-254-black.webp"]', true, 1),
  ('Kenya Jersey, Geometric Lion, Red', 'kenya-jersey-geometric-lion-red', 'A light Kenya supporter jersey with a geometric lion design and the flag on the chest. Red.', 2500, '${sizes(2500)}', '["shop-lion-red.webp"]', true, 2),
  ('Kenya Rugby Jersey, Lion, Red', 'kenya-rugby-jersey-lion-red', 'A Kenya rugby supporter jersey with a V-neck and flags on the sleeves. Red and black, with two roaring lions.', 3000, '${sizes(3000)}', '["shop-rugby-lion-red.webp"]', false, 3),
  ('Kenya Rugby Jersey, Lion, Green', 'kenya-rugby-jersey-lion-green', 'A Kenya rugby supporter jersey with a V-neck and flags on the sleeves. Green and black, with two roaring lions.', 3000, '${sizes(3000)}', '["shop-rugby-lion-green.webp"]', false, 4),
  ('Kenya Jersey, 254 Ni Home, Green', 'kenya-jersey-254-ni-home-green', 'A Kenya jersey with the shield and spears on the chest and 254 Ni Home on the sleeve. Black and green pattern.', 1500, '${sizes(1500)}', '["shop-254-green.webp"]', false, 5),
  ('Kenya Jersey, Geometric Lion, White', 'kenya-jersey-geometric-lion-white', 'A light Kenya supporter jersey with a geometric lion design and the flag on the chest. White.', 2500, '${sizes(2500)}', '["shop-lion-white.webp"]', false, 6),
  ('Kenya Jersey, Geometric Lion, Black', 'kenya-jersey-geometric-lion-black', 'A light Kenya supporter jersey with a geometric lion design and the flag on the chest. Black.', 2500, '${sizes(2500)}', '["shop-lion-black.webp"]', false, 7)
) v(name, slug, description, price, options, photos, featured, n) on conflict (slug) do nothing;
`,
`-- Customers' own pictures, hoodies, and our own art.
alter table products add column upload boolean not null default false;
update products set upload=true where slug in ('signature-custom-tee', 'branded-ceramic-mug', 'personalised-phone-cover');
insert into products (name, slug, description, price, category_id, option_name, options, personal, upload, photos, active, featured, created_at)
select 'Custom Hoodie', 'custom-hoodie', 'A warm hoodie printed with your picture, words or logo.', 2500, (select id from categories where slug='custom-branding'), 'Size', '${sizes(2500)}'::jsonb, 'Words to print', true, '["shop-eg-hoodie.webp"]'::jsonb, true, true, now() on conflict (slug) do nothing;
update categories set blurb='T-shirts, hoodies and promotional items' where slug='custom-branding' and blurb='T-shirts, corporate gifts and promotional items';
insert into categories (name, slug, blurb, sort) values ('Art collection', 'art-collection', 'Our own art on T-shirts and hoodies', 0) on conflict (slug) do nothing;
insert into products (name, slug, description, price, category_id, option_name, options, photos, active, created_at)
select v.name, v.slug, v.description, v.price, (select id from categories where slug='art-collection'), 'Colour and size', v.options::jsonb, v.photos::jsonb, true, now() - v.n * interval '1 second' from (values
  ('Golden Hour T-shirt', 'golden-hour-t-shirt', 'An acacia against a Nairobi sunset. Our own art, printed on a cotton T-shirt. In black or white.', 1500, '${cloth(1500)}', '["shop-art-sun-tee-black.webp","shop-art-sun-tee-white.webp"]', 0),
  ('Golden Hour Hoodie', 'golden-hour-hoodie', 'An acacia against a Nairobi sunset. Our own art, printed on a warm hoodie. In black or white.', 2500, '${cloth(2500)}', '["shop-art-sun-hood-white.webp","shop-art-sun-hood-black.webp"]', 1),
  ('No Fear Hoodie', 'no-fear-hoodie', 'A lion made of sharp, bold shapes. Simba wa Nairobi. Our own art, printed on a warm hoodie. In black or white.', 2500, '${cloth(2500)}', '["shop-art-lion-hood-white.webp","shop-art-lion-hood-black.webp"]', 2),
  ('No Fear T-shirt', 'no-fear-t-shirt', 'A lion made of sharp, bold shapes. Simba wa Nairobi. Our own art, printed on a cotton T-shirt. In black or white.', 1500, '${cloth(1500)}', '["shop-art-lion-tee-black.webp","shop-art-lion-tee-white.webp"]', 3),
  ('Nairobi T-shirt', 'nairobi-t-shirt', 'The city skyline under a warm sky. City in the sun. Our own art, printed on a cotton T-shirt. In black or white.', 1500, '${cloth(1500)}', '["shop-art-city-tee-black.webp","shop-art-city-tee-white.webp"]', 4),
  ('Nairobi Hoodie', 'nairobi-hoodie', 'The city skyline under a warm sky. City in the sun. Our own art, printed on a warm hoodie. In black or white.', 2500, '${cloth(2500)}', '["shop-art-city-hood-white.webp","shop-art-city-hood-black.webp"]', 5),
  ('Own Orbit Hoodie', 'own-orbit-hoodie', 'A twisted check globe in blue, gold and black. Move different. Our own art, printed on a warm hoodie. In black or white.', 2500, '${cloth(2500)}', '["shop-art-orb-hood-white.webp","shop-art-orb-hood-black.webp"]', 6),
  ('Own Orbit T-shirt', 'own-orbit-t-shirt', 'A twisted check globe in blue, gold and black. Move different. Our own art, printed on a cotton T-shirt. In black or white.', 1500, '${cloth(1500)}', '["shop-art-orb-tee-black.webp","shop-art-orb-tee-white.webp"]', 7),
  ('Stand Guard T-shirt', 'stand-guard-t-shirt', 'A shield and two spears, with 254 underneath. Our own art, printed on a cotton T-shirt. In black or white.', 1500, '${cloth(1500)}', '["shop-art-shield-tee-black.webp","shop-art-shield-tee-white.webp"]', 8),
  ('Stand Guard Hoodie', 'stand-guard-hoodie', 'A shield and two spears, with 254 underneath. Our own art, printed on a warm hoodie. In black or white.', 2500, '${cloth(2500)}', '["shop-art-shield-hood-white.webp","shop-art-shield-hood-black.webp"]', 9),
  ('Mount Kenya Hoodie', 'mount-kenya-hoodie', 'The mountain drawn in map lines, with its height. Our own art, printed on a warm hoodie. In black or white.', 2500, '${cloth(2500)}', '["shop-art-peak-hood-white.webp","shop-art-peak-hood-black.webp"]', 10),
  ('Mount Kenya T-shirt', 'mount-kenya-t-shirt', 'The mountain drawn in map lines, with its height. Our own art, printed on a cotton T-shirt. In black or white.', 1500, '${cloth(1500)}', '["shop-art-peak-tee-black.webp","shop-art-peak-tee-white.webp"]', 11)
) v(name, slug, description, price, options, photos, n) on conflict (slug) do nothing;
`,
];
