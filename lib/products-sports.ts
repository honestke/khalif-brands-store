import type { Product } from './products';

const jerseyImage = 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=900&q=80';
const trainingImage = 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=900&q=80';

export const sportsProducts: Product[] = [
  { id:'jersey-2', name:'Premier Club Home Jersey', price:2800, category:'Jerseys & sportswear', image:jerseyImage, description:'Breathable match-day football jersey.', badge:'Best seller' },
  { id:'jersey-3', name:'Spanish League Away Jersey', price:2800, category:'Jerseys & sportswear', image:'https://images.unsplash.com/photo-1570498839593-e565b39455fc?auto=format&fit=crop&w=900&q=80', description:'A sharp away kit for dedicated supporters.' },
  { id:'jersey-4', name:'Italian League Jersey', price:2800, category:'Jerseys & sportswear', image:'https://images.unsplash.com/photo-1553778263-73a83bab9b0c?auto=format&fit=crop&w=900&q=80', description:'Classic football style with a modern fit.' },
  { id:'jersey-5', name:'National Team Jersey', price:3000, category:'Jerseys & sportswear', image:'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=900&q=80', description:'Show your colours on match day.' },
  { id:'jersey-6', name:'Custom Team Kit', price:3200, category:'Jerseys & sportswear', image:trainingImage, description:'Add your club name, number and player details.', badge:'Customisable' },
  { id:'track-1', name:'Football Training Tracksuit', price:5200, category:'Jerseys & sportswear', image:'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80', description:'Comfortable training set for all conditions.' },
  { id:'track-2', name:'Team Travel Tracksuit', price:5900, category:'Jerseys & sportswear', image:'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=900&q=80', description:'A coordinated look for your squad.' },
  { id:'glove-1', name:'Goalkeeper Grip Gloves', price:2500, category:'Sports equipment', image:trainingImage, description:'Confident grip and hand protection in goal.' },
  { id:'glove-2', name:'Junior Goalkeeper Gloves', price:1800, category:'Sports equipment', image:trainingImage, description:'A secure fit for young shot-stoppers.' },
  { id:'ball-1', name:'Match Football', price:1900, category:'Sports equipment', image:'https://images.unsplash.com/photo-1553778263-73a83bab9b0c?auto=format&fit=crop&w=900&q=80', description:'Durable ball built for regular play.' },
  { id:'ball-2', name:'Training Football', price:1500, category:'Sports equipment', image:'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=900&q=80', description:'Dependable for drills and daily practice.' },
  { id:'cone-1', name:'Agility Cone Set', price:1200, category:'Sports equipment', image:trainingImage, description:'Set up fast-paced training sessions anywhere.' },
  { id:'bib-1', name:'Team Training Bibs', price:2200, category:'Sports equipment', image:trainingImage, description:'High-visibility bibs for quick team drills.' },
  { id:'boot-1', name:'Football Boots', price:4800, category:'Sports equipment', image:'https://images.unsplash.com/photo-1511886929837-354d827aae26?auto=format&fit=crop&w=900&q=80', description:'Responsive boots for the pitch.' }
];
