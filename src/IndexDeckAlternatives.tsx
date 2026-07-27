import { useMemo, useState, type CSSProperties } from 'react';
import {
  BANDS,
  INDEX_RECIPES,
  findRecipeForBands,
  getBand,
  type BandId,
  type IndexRecipe
} from './data/indices';
import { TRAIT_FAMILIES } from './data/suits';

export type IndexDeckOption = 'gallery' | 'field-station' | 'mission-control' | 'spectrum' | 'atlas-grid' | 'notebook';

const OPTIONS: Array<{
  id: Exclude<IndexDeckOption, 'gallery'>;
  number: string;
  name: string;
  summary: string;
  bestFor: string;
}> = [
  {
    id: 'field-station',
    number: '01',
    name: 'Field Station',
    summary: 'A calm, progressive workbench that makes the band-pair lesson the primary action.',
    bestFor: 'Learners who need a clear first step.'
  },
  {
    id: 'mission-control',
    number: '02',
    name: 'Mission Control',
    summary: 'A task-led dashboard that starts with an environmental question, then reveals the bands.',
    bestFor: 'Scenario-based classroom activities.'
  },
  {
    id: 'spectrum',
    number: '03',
    name: 'Spectral Explorer',
    summary: 'A wavelength-first interface that puts the reflectance gap on a single horizontal rail.',
    bestFor: 'Users who think in spectral regions.'
  },
  {
    id: 'atlas-grid',
    number: '04',
    name: 'Atlas Grid',
    summary: 'A library-first catalog for browsing, comparing, and then inspecting the bands behind an index.',
    bestFor: 'Returning users who already know the index names.'
  },
  {
    id: 'notebook',
    number: '05',
    name: 'Lab Notebook',
    summary: 'A reflective three-column workspace that pairs observation, calculation, and interpretation.',
    bestFor: 'A guided lab or assessment worksheet.'
  }
];

const PRESET_BANDS: Record<string, BandId[]> = {
  vegetation: ['nir', 'red'],
  water: ['green', 'nir'],
  burn: ['nir', 'swir2'],
  built: ['swir1', 'nir']
};

function optionHref(id: IndexDeckOption): string {
  return id === 'gallery' ? '/?index-deck-options=gallery' : `/?index-deck-option=${id}`;
}

function useDeckPlayground(initialBands: BandId[] = []) {
  const [selectedBands, setSelectedBands] = useState<BandId[]>(initialBands);
  const recipe = useMemo(() => findRecipeForBands(selectedBands), [selectedBands]);

  const toggleBand = (bandId: BandId) => {
    setSelectedBands(current => {
      if (current.includes(bandId)) return current.filter(id => id !== bandId);
      return current.length >= 3 ? [bandId] : [...current, bandId];
    });
  };

  const applyPreset = (preset: keyof typeof PRESET_BANDS) => setSelectedBands(PRESET_BANDS[preset]);
  const clear = () => setSelectedBands([]);

  return { selectedBands, recipe, toggleBand, applyPreset, clear };
}

type Playground = ReturnType<typeof useDeckPlayground>;

function AlternativeHeader({ option }: { option?: Exclude<IndexDeckOption, 'gallery'> }) {
  return (
    <header className="deck-alternative-header">
      <div>
        <a className="deck-alternative-brand" href="/?start=workbench">GLOBE & ATLAS · BANDCRAFT</a>
        <h1>{option ? 'Alternative Index Deck' : 'Five ways to enter the Index Deck'}</h1>
      </div>
      <nav className="deck-alternative-nav" aria-label="Alternative Index Deck navigation">
        <a href="/?start=workbench">Original v1</a>
        <a href={optionHref('gallery')}>All five options</a>
      </nav>
    </header>
  );
}

function BandRail({ playground, compact = false }: { playground: Playground; compact?: boolean }) {
  return (
    <div className={`deck-band-rail ${compact ? 'compact' : ''}`} role="group" aria-label="Choose spectral bands">
      {BANDS.map(band => {
        const selected = playground.selectedBands.includes(band.id);
        return (
          <button
            key={band.id}
            type="button"
            className={`deck-band-tile ${selected ? 'selected' : ''}`}
            style={{ '--band-color': band.color } as CSSProperties}
            aria-pressed={selected}
            onClick={() => playground.toggleBand(band.id)}
          >
            <span className="deck-band-code">{band.bandCode}</span>
            <strong>{band.name.replace(' (VIS)', '').replace(' (VRE)', '')}</strong>
            <small>{band.wavelength}</small>
          </button>
        );
      })}
    </div>
  );
}

function FormulaReadout({ playground, label = 'Live formula readout' }: { playground: Playground; label?: string }) {
  const bandNames = playground.selectedBands.map(id => getBand(id).name.replace(' (VIS)', '').replace(' (VRE)', ''));
  return (
    <section className="deck-formula-readout" aria-live="polite">
      <div className="deck-formula-label">{label}</div>
      {playground.recipe ? (
        <>
          <strong>{playground.recipe.name}</strong>
          <code>{playground.recipe.formula}</code>
          <p>{playground.recipe.meaning}</p>
        </>
      ) : (
        <>
          <strong>{bandNames.length ? bandNames.join(' + ') : 'Select a band pair'}</strong>
          <p>{bandNames.length < 2 ? 'Choose two or three bands to reveal a standard index.' : 'That combination is not one of the standard recipes yet. Try another band.'}</p>
        </>
      )}
      <button type="button" className="deck-text-action" onClick={playground.clear}>Clear selection</button>
    </section>
  );
}

function QuickMissions({ playground }: { playground: Playground }) {
  return (
    <div className="deck-quick-missions" role="group" aria-label="Start with an environmental question">
      {([
        ['vegetation', '🌿', 'Where is vegetation?'],
        ['water', '💧', 'Where is open water?'],
        ['burn', '🔥', 'Where are burn scars?'],
        ['built', '🏙️', 'Where are built surfaces?']
      ] as const).map(([id, glyph, label]) => (
        <button key={id} type="button" onClick={() => playground.applyPreset(id)}>
          <span>{glyph}</span>{label}
        </button>
      ))}
    </div>
  );
}

function MiniIndexCard({ recipe, onSelect }: { recipe: IndexRecipe; onSelect?: () => void }) {
  return (
    <button type="button" className="deck-mini-index-card" onClick={onSelect}>
      <img src={recipe.cardArt} alt="" />
      <span className={`deck-family-tag family-${recipe.suit}`}>{TRAIT_FAMILIES[recipe.suit].shortLabel}</span>
      <strong>{recipe.name.split(' — ')[0]}</strong>
      <code>{recipe.formula}</code>
    </button>
  );
}

function FieldStation({ playground }: { playground: Playground }) {
  return (
    <div className="deck-option-layout field-station-layout">
      <section className="deck-option-hero">
        <span className="deck-option-kicker">FIELD STATION · BAND-FIRST</span>
        <h2>Build the contrast one band at a time.</h2>
        <p>Start with a question, choose the wavelengths that answer it, and keep the resulting index visible while you work.</p>
        <QuickMissions playground={playground} />
      </section>
      <section className="deck-option-panel field-station-picker">
        <div className="deck-option-step"><span>01</span><div><strong>Choose spectral bands</strong><small>Up to three bands · click again to remove</small></div></div>
        <BandRail playground={playground} />
      </section>
      <FormulaReadout playground={playground} label="02 · What did you build?" />
      <aside className="deck-option-note"><span>WHY THIS WORKS</span><strong>One primary action per stage keeps the learning path visible.</strong><p>Best when the learner is new to band math and needs the interface to teach the sequence.</p></aside>
    </div>
  );
}

function MissionControl({ playground }: { playground: Playground }) {
  const featured = INDEX_RECIPES.slice(0, 6);
  return (
    <div className="deck-option-layout mission-control-layout">
      <aside className="mission-sidebar">
        <span className="deck-option-kicker">MISSION CONTROL</span>
        <h2>Choose an observation.</h2>
        <p>Every mission gives the band choice a reason.</p>
        <QuickMissions playground={playground} />
        <div className="mission-sidebar-rule" />
        <a href={optionHref('atlas-grid')}>Browse the full index library →</a>
      </aside>
      <main className="mission-main-panel">
        <div className="mission-status"><span className="status-dot" />WORKBENCH READY <span>·</span> SENTINEL-2 / LANDSAT-8</div>
        <h2>What do you want to see?</h2>
        <p className="mission-prompt">Select a mission on the left, or build your own contrast from the spectral bands below.</p>
        <BandRail playground={playground} compact />
        <FormulaReadout playground={playground} label="Mission result" />
        <div className="mission-featured-grid">
          {featured.map(recipe => <MiniIndexCard key={recipe.id} recipe={recipe} onSelect={() => playground.applyPreset(recipe.id === 'ndvi' || recipe.id === 'evi' ? 'vegetation' : recipe.id === 'ndwi' ? 'water' : 'built')} />)}
        </div>
      </main>
    </div>
  );
}

function SpectrumExplorer({ playground }: { playground: Playground }) {
  const wavelengthBands = [...BANDS].sort((a, b) => Number.parseFloat(a.wavelength) - Number.parseFloat(b.wavelength));
  return (
    <div className="deck-option-layout spectrum-layout">
      <section className="spectrum-hero">
        <span className="deck-option-kicker">SPECTRAL EXPLORER · WAVELENGTH-FIRST</span>
        <h2>Find the reflectance gap.</h2>
        <p>Visible light, near-infrared, shortwave infrared, and thermal energy each tell a different part of the surface story.</p>
      </section>
      <section className="spectrum-panel">
        <div className="spectrum-axis-labels"><span>VISIBLE</span><span>NIR</span><span>SWIR</span><span>THERMAL</span></div>
        <div className="spectrum-rail" role="group" aria-label="Spectral wavelength rail">
          {wavelengthBands.map(band => {
            const selected = playground.selectedBands.includes(band.id);
            return <button key={band.id} type="button" className={`spectrum-band ${selected ? 'selected' : ''}`} style={{ '--band-color': band.color, '--band-position': `${((Number.parseFloat(band.wavelength) - 490) / (10900 - 490)) * 100}%` } as CSSProperties} onClick={() => playground.toggleBand(band.id)} aria-pressed={selected}><span>{band.bandCode}</span><small>{band.name.replace(' (VIS)', '').replace(' (VRE)', '')}</small></button>;
          })}
        </div>
        <FormulaReadout playground={playground} label="Contrast under inspection" />
      </section>
      <div className="spectrum-teaching-grid">
        <div><span>VISIBLE</span><strong>Color and chlorophyll clues</strong><p>Blue, green, and red help explain why leaves look green and absorb red.</p></div>
        <div><span>INFRARED</span><strong>Structure, moisture, and heat</strong><p>NIR and SWIR reveal signals the human eye cannot see.</p></div>
        <div><span>DESIGN CHOICE</span><strong>Wide spectrum, small decision</strong><p>Good for teaching why two bands can answer one narrow environmental question.</p></div>
      </div>
    </div>
  );
}

function AtlasGrid({ playground }: { playground: Playground }) {
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState('all');
  const filtered = INDEX_RECIPES.filter(recipe => {
    const matchesQuery = `${recipe.id} ${recipe.name} ${recipe.categoryName}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (family === 'all' || recipe.suit === family);
  }).slice(0, 12);
  return (
    <div className="deck-option-layout atlas-grid-layout">
      <section className="atlas-grid-heading">
        <div><span className="deck-option-kicker">ATLAS GRID · LIBRARY-FIRST</span><h2>Browse the index shelf.</h2><p>Start with a known index, then inspect the band roles behind it.</p></div>
        <div className="atlas-grid-count"><strong>25</strong><span>documented indices</span></div>
      </section>
      <section className="atlas-grid-toolbar" aria-label="Filter index library">
        <label><span>Search</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="NDVI, water, burn…" /></label>
        <div className="atlas-filter-row" role="group" aria-label="Index family">
          {['all', 'flora', 'hydro', 'urban', 'thermal'].map(item => <button key={item} type="button" className={family === item ? 'active' : ''} onClick={() => setFamily(item)}>{item}</button>)}
        </div>
      </section>
      <section className="atlas-index-grid" aria-label="Index library results">
        {filtered.map(recipe => <MiniIndexCard key={recipe.id} recipe={recipe} onSelect={() => playground.applyPreset(recipe.id === 'ndvi' || recipe.id === 'evi' ? 'vegetation' : recipe.id === 'ndwi' || recipe.id === 'mndwi' ? 'water' : recipe.id === 'nbr' ? 'burn' : 'built')} />)}
      </section>
      <div className="atlas-grid-inspector"><BandRail playground={playground} compact /><FormulaReadout playground={playground} label="Band inspector" /></div>
    </div>
  );
}

function LabNotebook({ playground }: { playground: Playground }) {
  const [question, setQuestion] = useState('Which surface am I trying to separate?');
  return (
    <div className="deck-option-layout notebook-layout">
      <section className="notebook-heading"><span className="deck-option-kicker">LAB NOTEBOOK · REFLECTIVE WORKFLOW</span><h2>Observe. Calculate. Explain.</h2><p>A worksheet-like Index Deck for learners who need to record the reason behind the band choice.</p></section>
      <div className="notebook-columns">
        <section className="notebook-page"><span className="notebook-page-number">01 · OBSERVATION</span><label>My question<textarea value={question} onChange={event => setQuestion(event.target.value)} /></label><QuickMissions playground={playground} /><div className="notebook-rule" /><p>Tip: describe the surface before reaching for a formula.</p></section>
        <section className="notebook-page"><span className="notebook-page-number">02 · CALCULATION</span><p className="notebook-instruction">Choose the bands that should respond differently.</p><BandRail playground={playground} compact /><FormulaReadout playground={playground} label="Working formula" /></section>
        <section className="notebook-page notebook-reflection"><span className="notebook-page-number">03 · INTERPRETATION</span>{playground.recipe ? <><strong>{playground.recipe.name}</strong><p>{playground.recipe.meaning}</p><div className="notebook-interpretation"><span>CHECK</span><strong>Does the formula answer your question?</strong></div></> : <><strong>Your explanation will appear here.</strong><p>Choose two or three bands to connect your observation to a documented index.</p></>}</section>
      </div>
    </div>
  );
}

function AlternativeView({ option }: { option: Exclude<IndexDeckOption, 'gallery'> }) {
  const initial = option === 'mission-control' ? PRESET_BANDS.vegetation : [];
  const playground = useDeckPlayground(initial);
  switch (option) {
    case 'field-station': return <FieldStation playground={playground} />;
    case 'mission-control': return <MissionControl playground={playground} />;
    case 'spectrum': return <SpectrumExplorer playground={playground} />;
    case 'atlas-grid': return <AtlasGrid playground={playground} />;
    case 'notebook': return <LabNotebook playground={playground} />;
  }
}

function Gallery() {
  return (
    <div className="deck-options-gallery">
      <section className="deck-gallery-intro"><span className="deck-option-kicker">INDEX DECK · ALTERNATIVE DIRECTIONS</span><h2>Same science. Five different entry points.</h2><p>V1 remains the original band-first workbench. These options explore how the same 25 documented indices could be organized for different learning styles and repeat-use patterns.</p></section>
      <div className="deck-options-card-grid">
        {OPTIONS.map(option => <a key={option.id} className={`deck-option-card option-card-${option.id}`} href={optionHref(option.id)}><span className="deck-option-number">{option.number}</span><h3>{option.name}</h3><p>{option.summary}</p><span className="deck-option-best">Best for: {option.bestFor}</span><span className="deck-card-link">Open this direction →</span></a>)}
      </div>
      <div className="deck-gallery-footer"><a href="/?start=workbench">← Return to original v1</a><span>All options preserve the same band data, index recipes, and guided selection logic.</span></div>
    </div>
  );
}

export default function IndexDeckAlternatives({ option }: { option: IndexDeckOption }) {
  const isGallery = option === 'gallery';
  return (
    <main className={`deck-alternatives-page ${isGallery ? 'is-gallery' : `is-${option}`}`}>
      <AlternativeHeader option={isGallery ? undefined : option} />
      <div className="deck-alternatives-content">
        {isGallery ? <Gallery /> : <><div className="deck-option-meta"><span>{OPTIONS.find(item => item.id === option)?.number} / 05</span><strong>{OPTIONS.find(item => item.id === option)?.name}</strong><span>{OPTIONS.find(item => item.id === option)?.bestFor}</span></div><AlternativeView option={option} /></>}
      </div>
    </main>
  );
}
