import React, { useState } from 'react';
import './App.css';

function AQIColor(aqi){
  if (aqi === null || aqi === undefined) return '#999';
  if (aqi <= 50) return '#009966';
  if (aqi <= 100) return '#ffde33';
  if (aqi <= 150) return '#ff9933';
  if (aqi <= 200) return '#cc0033';
  if (aqi <= 300) return '#660099';
  return '#7e0023';
}

function App(){
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingFeed, setLoadingFeed] = useState(false);

  async function doSearch(e){
    e.preventDefault();
    if (!q.trim()) return;
    setLoadingSearch(true);
    setError(null);
    setSelected(null);
    try {
      const res = await fetch(`/api/search?city=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (res.ok && data.status === 'ok') setResults(data.results || []);
      else setError(data.message || 'No results');
    } catch (err) {
      setError('Search failed');
    } finally { setLoadingSearch(false); }
  }

  async function openFeed(uid){
    setLoadingFeed(true);
    setError(null);
    try {
      const res = await fetch(`/api/feed/${uid}`);
      const data = await res.json();
      if (res.ok && data.status === 'ok') setSelected(data);
      else setError(data.message || 'No feed');
    } catch (err) {
      setError('Failed to fetch feed');
    } finally { setLoadingFeed(false); }
  }

  return (
    <div className="App">
      <header>
        <h1>City AQI Search</h1>
        <form onSubmit={doSearch} className="searchForm">
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Enter city name (e.g., Delhi, Los Angeles)" />
          <button type="submit" disabled={loadingSearch}>{loadingSearch? 'Searching...': 'Search'}</button>
        </form>
        {error && <div className="error">{error}</div>}
      </header>

      <main>
        <section className="results">
          <h2>Results</h2>
          {results.length===0 && <p>No matches yet.</p>}
          <div className="grid">
            {results.map(r=>(
              <div key={r.uid} className="card" onClick={()=>openFeed(r.uid)}>
                <h3>{r.name}</h3>
                <div className="meta">
                  <div>AQI: <span style={{color: AQIColor(r.aqi), fontWeight: 700}}>{r.aqi ?? '—'}</span></div>
                  <div>Lat: {r.lat ?? '-'}, Lon: {r.lon ?? '-'}</div>
                </div>
                <div className="action">View details</div>
              </div>
            ))}
          </div>
        </section>

        <section className="detail">
          <h2>Details</h2>
          {loadingFeed && <p>Loading...</p>}
          {selected ? (
            <div className="detailCard">
              <h3>{selected.name}</h3>
              <div className="aqiLarge" style={{borderColor: AQIColor(selected.aqi)}}>
                <div className="aqiValue" style={{color: AQIColor(selected.aqi)}}>{selected.aqi ?? '—'}</div>
                <div className="aqiText">{selected.health_recommendation}</div>
              </div>

              <div className="pollutants">
                <h4>Pollutant concentrations (iaqi)</h4>
                <ul>
                  {Object.entries(selected.iaqi || {}).map(([k,v])=>(
                    <li key={k}><strong>{k.toUpperCase()}</strong>: {v && v.v !== undefined ? v.v : v}</li>
                  ))}
                </ul>
              </div>

              <div className="metaSmall">
                <div>Dominant pollutant: {selected.dominant_pollutant || '—'}</div>
                <div>Time: {selected.time || '—'}</div>
                <div>Attributions: {selected.attribution && selected.attribution.length ? selected.attribution.join(', ') : '—'}</div>
              </div>
            </div>
          ) : <p>Click a result to view full details.</p>}
        </section>
      </main>
    </div>
  );
}

export default App;
