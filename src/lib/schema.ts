/* Tables are created by the shop itself the first time it starts. Add changes as a new entry at the end. */
const sizes = (price: number) => JSON.stringify(["S", "M", "L", "XL", "XXL"].map((name) => ({ name, price })));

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
];
