'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';

type Dish = { id: string; category: string; name: string; description_de: string | null; description_el: string | null; sort_order: number };
type Wine = { id: string; name: string; color: 'white' | 'rose' | 'red'; grapes: string | null; region: string | null; description_de: string | null; bottle_price_eur: number | null; service_formats: { volume_l: number; price_eur: number }[] };
type Pairing = { id: string; dish_id: string; wine_id: string; rank: number; explanation_de: string | null; verified_by_human: boolean };

const categoryNames: Record<string, string> = {
  all: 'Alle Gerichte', lamb: 'Lamm', chicken: 'Hähnchen', minced_meat: 'Hackfleisch',
  gyros: 'Gyros', pork: 'Schwein', fish_seafood: 'Fisch & Meeresfrüchte', grill_mix: 'Grill-Mix'
};

export default function Home() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [wines, setWines] = useState<Wine[]>([]);
  const [pairings, setPairings] = useState<Pairing[]>([]);
  const [selected, setSelected] = useState<Dish | null>(null);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      if (!supabase) { setError('Die Supabase-Verbindung fehlt noch. Bitte die Umgebungsvariablen in Vercel eintragen.'); setLoading(false); return; }
      const { data: restaurant, error: restaurantError } = await supabase.from('restaurants').select('id').eq('slug', 'rhodos-cottbus').single();
      if (restaurantError || !restaurant) { setError('Das Restaurant konnte nicht geladen werden. Bitte Datenbank und Zugriffsrechte prüfen.'); setLoading(false); return; }
      const [dishResult, wineResult, pairingResult] = await Promise.all([
        supabase.from('dishes').select('id,category,name,description_de,description_el,sort_order').eq('restaurant_id', restaurant.id).eq('active', true).order('sort_order'),
        supabase.from('wines').select('id,name,color,grapes,region,description_de,bottle_price_eur,service_formats').eq('restaurant_id', restaurant.id).eq('active', true).order('color').order('name'),
        supabase.from('dish_wine_recommendations').select('id,dish_id,wine_id,rank,explanation_de,verified_by_human').eq('restaurant_id', restaurant.id).eq('verified_by_human', true).order('rank')
      ]);
      if (dishResult.error || wineResult.error || pairingResult.error) { setError('Die Daten konnten nicht vollständig geladen werden. Bitte die SQL-Zugriffsrichtlinien prüfen.'); setLoading(false); return; }
      setDishes(dishResult.data ?? []); setWines(wineResult.data ?? []); setPairings(pairingResult.data ?? []); setLoading(false);
    }
    load();
  }, []);

  const filtered = useMemo(() => dishes.filter(d => (category === 'all' || d.category === category) && `${d.name} ${d.description_de ?? ''}`.toLowerCase().includes(query.toLowerCase())), [dishes, category, query]);
  const selectedPairings = selected ? pairings.filter(p => p.dish_id === selected.id).sort((a,b) => a.rank-b.rank).map(p => ({...p, wine: wines.find(w => w.id === p.wine_id)})).filter(p => p.wine) : [];
  const euro = (n: number | null) => n == null ? 'Preis auf Anfrage' : `${n.toFixed(2).replace('.', ',')} €`;

  return <main className="shell">
    <header className="topbar"><div className="brandmark">W</div><div><div className="brand">WEINSOMMELIE</div><div className="subbrand">DIGITAL WINE COMPANION</div></div><span className="top-spacer"/><span className="language">DE</span><span className="language muted">EN</span><span className="language muted">EL</span></header>
    <section className="hero"><div className="hero-kicker">RESTAURANT · COTTBUS</div><h1>RHODOS</h1><p>Finden Sie den Wein, der Ihr Gericht perfekt begleitet.</p><div className="hero-rule"/><div className="hero-note">GUTE KÜCHE. GUTE WEINE. DIE RICHTIGE EMPFEHLUNG.</div></section>
    <section className="content"><div className="section-heading"><div><div className="eyebrow">UNSERE SPEISEKARTE</div><h2>Was darf es sein?</h2><p>Wählen Sie Ihr Hauptgericht aus.</p></div><div className="dish-count">{dishes.length || '—'} GERichte</div></div>
      <input className="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Gericht suchen …" aria-label="Gericht suchen" />
      <div className="filters">{Object.entries(categoryNames).map(([key,label])=><button key={key} className={category===key?'filter active':'filter'} onClick={()=>setCategory(key)}>{label}</button>)}</div>
      {loading ? <div className="notice">Die Speisekarte wird geladen …</div> : error ? <div className="notice error">{error}</div> : <div className="layout"><div className="dish-grid">{filtered.map(d=><button key={d.id} className={`dish-card ${selected?.id===d.id?'chosen':''}`} onClick={()=>setSelected(d)}><span className="dish-category">{categoryNames[d.category] ?? d.category}</span><strong>{d.name}</strong><span className="dish-description">{d.description_de}</span><span className="choose">WEIN BEGLEITUNG ANSEHEN ↗</span></button>)}</div>
      <aside className="recommendation"><div className="eyebrow">IHRE WEINBEGLEITUNG</div>{selected ? <><h3>{selected.name}</h3><p className="aside-desc">{selected.description_de}</p>{selectedPairings.length ? selectedPairings.map(p=><div className="wine-card" key={p.id}><div className="wine-type">{p.wine?.color==='white'?'WEISSWEIN':p.wine?.color==='rose'?'ROSÉ':'ROTWEIN'}</div><strong>{p.wine?.name}</strong><p>{p.explanation_de}</p><div className="wine-price">{euro(p.wine?.bottle_price_eur ?? null)} / Flasche</div></div>) : <div className="empty-pairing">Für dieses Gericht werden die Weinempfehlungen gerade sorgfältig zusammengestellt. Fragen Sie gern unser Service-Team.</div>}</> : <div className="empty-state"><div className="glass">◯</div><h3>Wählen Sie ein Gericht</h3><p>Wir zeigen Ihnen dazu passende Weine aus der Weinkarte des RHODOS.</p></div>}</aside></div>}
    </section>
    <footer><span>RHODOS · COTTBUS</span><span>POWERED BY WEINSOMMELIE</span></footer>
  </main>;
}
