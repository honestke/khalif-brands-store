'use client';
import Image from 'next/image';
import { useState } from 'react';
import { jerseyCompetitions } from '@/lib/jersey-collections';
import { useCart } from './cart-provider';

export function JerseyCollection() {
  const [competition, setCompetition] = useState(jerseyCompetitions[0]);
  const [team, setTeam] = useState(competition.teams[0]);
  const [size, setSize] = useState('M');
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const { add } = useCart();
  const selectCompetition = (item: typeof competition) => { setCompetition(item); setTeam(item.teams[0]); };
  const addJersey = () => add({ id: `jersey-${competition.name}-${team}-${size}-${name}-${number}`, name: `${team} Jersey`, price: 2800, category: 'Jerseys & sportswear', image: competition.image, description: `${competition.name} · Size ${size}${name ? ` · ${name}` : ''}${number ? ` #${number}` : ''}` });
  return <section className="jersey-browser"><p className="eyebrow">FOOTBALL JERSEYS</p><h2>Browse by competition.</h2><div className="competition-grid">{jerseyCompetitions.map(item => <button className={item.name === competition.name ? 'competition active' : 'competition'} onClick={() => selectCompetition(item)} key={item.name}><Image src={item.image} alt="" fill sizes="(max-width: 700px) 70vw, 210px"/><span>{item.name}</span></button>)}</div><div className="jersey-config"><div><p className="eyebrow">{competition.name}</p><h3>Choose your team and personalize your jersey.</h3><div className="team-options">{competition.teams.map(item => <button className={item === team ? 'active' : ''} onClick={() => setTeam(item)} key={item}>{item}</button>)}</div></div><div className="custom-fields"><label>Size<select value={size} onChange={event => setSize(event.target.value)}>{['S', 'M', 'L', 'XL', 'XXL'].map(item => <option key={item}>{item}</option>)}</select></label><label>Player name (optional)<input value={name} maxLength={14} onChange={event => setName(event.target.value.toUpperCase())}/></label><label>Number (optional)<input value={number} inputMode="numeric" maxLength={2} onChange={event => setNumber(event.target.value)}/></label><button className="button gold" onClick={addJersey}>Add {team} jersey · KES 2,800</button></div></div></section>;
}
