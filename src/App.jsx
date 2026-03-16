import React, { useState } from 'react';
import { CloudRain, Sun, Wind, Clock, MapPin, Search, Loader2, AlertCircle } from 'lucide-react';
import { getCoordinates, getHourlyWeather } from './WeatherService';
import { findBestWalkTimes } from './walkAlgorithm';
import './index.css';

function App() {
  const [duration, setDuration] = useState(60);
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!location.trim()) return;

    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const coords = await getCoordinates(location);
      const hourlyData = await getHourlyWeather(coords.lat, coords.lon);
      const walkTimes = findBestWalkTimes(hourlyData, duration);

      if (walkTimes.length === 0) {
        setError("Geen wandelmomenten gevonden voor vandaag/morgen.");
      } else {
        setResults(walkTimes);
      }
    } catch (err) {
      setError(err.message || 'Er is een fout opgetreden bij het ophalen van gegevens.');
    } finally {
      setLoading(false);
    }
  };

  const bestOption = results.length > 0 ? results[0] : null;
  const alternatives = results.length > 1 ? results.slice(1) : [];

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-8 animate-fade-in relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-100/50 blur-3xl -z-10 mix-blend-multiply transition-all duration-1000"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-100/50 blur-3xl -z-10 mix-blend-multiply transition-all duration-1000"></div>

      <header className="w-full max-w-4xl flex items-center justify-between mb-12">
        <div className="flex items-center gap-3">
          <div className="bg-primary-600 p-2.5 rounded-xl shadow-lg shadow-primary-500/30">
            <Sun className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-br from-slate-900 to-slate-600 bg-clip-text text-transparent tracking-tight">
            Walk Advisor
          </h1>
        </div>
      </header>

      <main className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-8">

        {/* Input Form Column */}
        <section className="md:col-span-5 flex flex-col gap-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="card shadow-md">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-800">
              <MapPin className="w-5 h-5 text-primary-500" />
              Plan je wandeling
            </h2>

            <form onSubmit={handleSearch} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Locatie
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Bijv. Utrecht"
                  className="input-field shadow-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 flex justify-between mb-1.5">
                  <span>Wandelduur</span>
                  <span className="text-primary-600 bg-primary-50 px-2 py-0.5 rounded-md">{duration} min</span>
                </label>
                <input
                  type="range"
                  min="15"
                  max="180"
                  step="15"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full mt-3 accent-primary-600 cursor-pointer"
                />
                <div className="flex justify-between text-xs font-medium text-slate-400 mt-2">
                  <span>15m</span>
                  <span>1u</span>
                  <span>2u</span>
                  <span>3u</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary mt-4 flex items-center justify-center gap-2 h-12 text-base font-semibold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Zoeken...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Vind beste moment
                  </>
                )}
              </button>
            </form>
          </div>
        </section>

        {/* Results Column */}
        <section className="md:col-span-7 flex flex-col gap-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>

          {error && (
            <div className="card border-red-200 bg-red-50 text-red-800 flex items-start gap-3 animate-fade-in shadow-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="font-medium">{error}</p>
            </div>
          )}

          {!error && !loading && results.length === 0 && (
            <div className="card border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center p-12 text-center text-slate-500 min-h-[300px] border-dashed">
              <MapPin className="w-12 h-12 text-slate-300 mb-4" />
              <p className="font-medium text-lg">Vul je locatie in en ontdek<br />het beste moment voor je wandeling.</p>
            </div>
          )}

          {bestOption && (
            <div className="card relative overflow-hidden bg-gradient-to-br from-primary-600 to-primary-800 text-white border-none shadow-xl shadow-primary-900/10 animate-fade-in hover:shadow-2xl hover:shadow-primary-900/20 transition-all duration-300 group">
              <div className="absolute -top-12 -right-12 p-8 opacity-10 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-700">
                <Sun className="w-64 h-64" />
              </div>

              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-sm font-semibold mb-6 shadow-sm border border-white/10">
                  <span className={`w-2 h-2 rounded-full ${bestOption.isDry ? 'bg-green-400 animate-pulse' : 'bg-yellow-400'}`}></span>
                  {bestOption.isDry ? 'Perfect Weer' : 'Beste Optie'}
                </div>

                <h2 className="text-5xl font-extrabold mb-3 tracking-tight">{bestOption.timeFormatted} <span className="text-2xl text-primary-200 font-semibold tracking-normal">uur</span></h2>
                <p className="text-primary-50 text-lg mb-8 max-w-md leading-relaxed">
                  {bestOption.motivation}
                </p>

                <div className="grid grid-cols-3 gap-6 border-t border-white/20 pt-6">
                  <div className="flex flex-col gap-1.5 hover:-translate-y-1 transition-transform">
                    <span className="text-primary-200 text-sm font-medium flex items-center gap-1.5">
                      <CloudRain className="w-4 h-4" /> Neerslag
                    </span>
                    <span className="text-2xl font-bold">{bestOption.precipProb}%</span>
                  </div>
                  <div className="flex flex-col gap-1.5 hover:-translate-y-1 transition-transform">
                    <span className="text-primary-200 text-sm font-medium flex items-center gap-1.5">
                      <Wind className="w-4 h-4" /> Wind
                    </span>
                    <span className="text-2xl font-bold">{bestOption.windBft} <span className="text-sm font-medium text-primary-200">Bft</span></span>
                  </div>
                  <div className="flex flex-col gap-1.5 hover:-translate-y-1 transition-transform">
                    <span className="text-primary-200 text-sm font-medium flex items-center gap-1.5">
                      <Clock className="w-4 h-4" /> Tot
                    </span>
                    <span className="text-2xl font-bold">{bestOption.endTimeFormatted}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {alternatives.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
              {alternatives.map((alt) => (
                <div key={alt.id} className="card hover:border-primary-300 hover:shadow-md transition-all cursor-pointer bg-white group border-slate-200">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xl font-bold text-slate-800 group-hover:text-primary-600 transition-colors">{alt.timeFormatted}</span>
                    <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-500 rounded-md">Alternatief</span>
                  </div>
                  <p className="text-sm text-slate-500 mb-5 font-medium leading-relaxed">{alt.motivation}</p>

                  <div className="flex items-center gap-5 text-sm text-slate-700 font-semibold">
                    <span className="flex items-center gap-1.5"><CloudRain className="w-4 h-4 text-primary-400" /> {alt.precipProb}%</span>
                    <span className="flex items-center gap-1.5"><Sun className="w-4 h-4 text-orange-400" /> {alt.temp}°C</span>
                    <span className="flex items-center gap-1.5"><Wind className="w-4 h-4 text-slate-400" /> {alt.windBft} Bft</span>
                  </div>
                </div>
              ))}
            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default App;
