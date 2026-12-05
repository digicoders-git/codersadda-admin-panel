import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Loader2, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const DEFAULT_CITIES = [
  'Lucknow',
  'Noida',
  'Gurugram',
  'Delhi',
  'New Delhi',
  'Bengaluru',
  'Pune',
  'Hyderabad',
  'Mumbai',
  'Chennai',
  'Kolkata',
  'Jaipur',
  'Indore',
  'Kanpur',
  'Chandigarh',
  'Bhopal',
  'Remote',
];

let googlePlacesLoadPromise = null;

function loadGooglePlacesScript(apiKey) {
  if (!apiKey) return Promise.resolve(false);
  if (window.google?.maps?.places) return Promise.resolve(true);
  if (googlePlacesLoadPromise) return googlePlacesLoadPromise;

  googlePlacesLoadPromise = new Promise((resolve) => {
    const existing = document.querySelector('script[data-google-places="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(!!window.google?.maps?.places));
      existing.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.dataset.googlePlaces = 'true';
    script.onload = () => resolve(!!window.google?.maps?.places);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return googlePlacesLoadPromise;
}

async function fetchGoogleSuggestions(query, mode, apiKey) {
  // 1. Try Places API (New) REST endpoint directly (fast, no extra Maps JS script needed)
  try {
    const body = {
      input: query,
      includedRegionCodes: ['in'],
      ...(mode === 'city' ? { includedPrimaryTypes: ['(cities)'] } : {}),
    };

    const res = await fetch(
      'https://places.googleapis.com/v1/places:autocomplete',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
        },
        body: JSON.stringify(body),
      }
    );

    if (res.ok) {
      const data = await res.json();
      const suggestions = Array.isArray(data?.suggestions)
        ? data.suggestions
        : [];
      const parsed = suggestions
        .map((s) => {
          const p = s?.placePrediction;
          if (!p) return null;
          const mainText =
            p.structuredFormat?.mainText?.text || p.text?.text || '';
          const secondaryText = p.structuredFormat?.secondaryText?.text || '';
          const fullText = p.text?.text || `${mainText}${secondaryText ? `, ${secondaryText}` : ''}`;
          if (!mainText) return null;
          return {
            title: mainText,
            subtitle: secondaryText,
            value: mode === 'address' ? fullText : mainText,
          };
        })
        .filter(Boolean);

      if (parsed.length > 0) return parsed;
    }
  } catch {
    // Fall through to Maps JS AutocompleteService
  }

  // 2. Fallback to Google Maps JS AutocompleteService if enabled
  const ready = await loadGooglePlacesScript(apiKey);
  if (!ready || !window.google?.maps?.places) return [];

  return new Promise((resolve) => {
    const service = new window.google.maps.places.AutocompleteService();
    const request = {
      input: query,
      componentRestrictions: { country: 'in' },
      ...(mode === 'city' ? { types: ['(cities)'] } : {}),
    };

    service.getPlacePredictions(request, (predictions, status) => {
      if (
        status !== window.google.maps.places.PlacesServiceStatus.OK ||
        !predictions
      ) {
        resolve([]);
        return;
      }

      resolve(
        predictions.map((p) => {
          const mainText =
            p.structured_formatting?.main_text || p.description || '';
          const secondaryText = p.structured_formatting?.secondary_text || '';
          return {
            title: mainText,
            subtitle: secondaryText,
            value: mode === 'address' ? p.description : mainText,
          };
        })
      );
    });
  });
}

async function fetchPhotonSuggestions(query, mode) {
  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
      query
    )}&limit=6&lat=22.9734&lon=78.6569&lang=en`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    const features = Array.isArray(data?.features) ? data.features : [];

    return features
      .map((f) => {
        const props = f?.properties || {};
        const name = (props.name || '').trim();
        const street = (props.street || '').trim();
        const city = (props.city || props.town || props.village || '').trim();
        const district = (props.county || '').trim();
        const state = (props.state || '').trim();
        const postcode = (props.postcode || '').trim();
        const country = (props.country || '').trim();

        const title = name || city || street;
        if (!title) return null;

        const subParts = [];
        for (const p of [street, city, district, state, postcode, country]) {
          if (
            p &&
            p.toLowerCase() !== title.toLowerCase() &&
            !subParts.some((s) => s.toLowerCase() === p.toLowerCase())
          ) {
            subParts.push(p);
          }
        }

        const fullAddressParts = [];
        for (const p of [name, street, city, state, postcode, country]) {
          if (
            p &&
            !fullAddressParts.some((s) => s.toLowerCase() === p.toLowerCase())
          ) {
            fullAddressParts.push(p);
          }
        }

        return {
          title,
          subtitle: subParts.join(', '),
          value: mode === 'address' ? fullAddressParts.join(', ') : city || title,
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

function LocationAutocomplete({
  value,
  onChange,
  placeholder,
  required = false,
  mode = 'city',
  multiline = false,
  rows = 3,
  inputStyle = {},
  className = '',
  showIcon = false,
}) {
  const { colors, isDarkMode } = useTheme();
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const debounceRef = useRef(null);

  const googleApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const getLocalMatches = (query) => {
    if (mode !== 'city') return [];
    const q = (query || '').trim().toLowerCase();
    return DEFAULT_CITIES.filter((c) => !q || c.toLowerCase().includes(q))
      .slice(0, 6)
      .map((city) => ({
        title: city,
        subtitle: city === 'Remote' ? 'Work from anywhere' : 'India',
        value: city,
      }));
  };

  const searchLocations = (query) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const trimmed = (query || '').trim();
    const localMatches = getLocalMatches(trimmed);

    if (trimmed.length < 2) {
      setSuggestions(localMatches);
      setLoading(false);
      setOpen(localMatches.length > 0);
      return;
    }

    setLoading(true);
    setOpen(true);

    debounceRef.current = setTimeout(async () => {
      let remote = [];
      if (googleApiKey) {
        remote = await fetchGoogleSuggestions(trimmed, mode, googleApiKey);
      }
      if (remote.length === 0) {
        remote = await fetchPhotonSuggestions(trimmed, mode);
      }

      const seen = new Set();
      const merged = [];
      for (const item of [...remote, ...localMatches]) {
        const key = `${item.title.toLowerCase()}|${item.subtitle.toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(item);
        }
        if (merged.length >= 7) break;
      }

      setSuggestions(merged);
      setLoading(false);
      setOpen(merged.length > 0);
    }, 300);
  };

  const handleSelect = (item) => {
    onChange(item.value);
    setOpen(false);
  };

  const dropdownBg = colors.sidebar || (isDarkMode ? '#00113f' : '#ffffff');
  const dropdownBorder = isDarkMode ? 'rgba(148, 163, 184, 0.25)' : '#e2e8f0';
  const hoverBg = isDarkMode ? 'rgba(255, 255, 255, 0.06)' : '#f8fafc';

  return (
    <div ref={containerRef} className="relative">
      {showIcon && (
        <MapPin
          className={`absolute left-3 ${
            multiline ? 'top-3' : 'top-1/2 -translate-y-1/2'
          } opacity-40 pointer-events-none`}
          size={16}
          style={{ color: colors.text }}
        />
      )}

      {multiline ? (
        <textarea
          rows={rows}
          required={required}
          value={value || ''}
          onFocus={() => {
            if ((value || '').trim().length >= 2) searchLocations(value);
          }}
          onChange={(e) => {
            onChange(e.target.value);
            searchLocations(e.target.value);
          }}
          placeholder={placeholder}
          className={`${className} ${showIcon ? 'pl-10 pr-8' : 'px-4 pr-8'}`}
          style={inputStyle}
        />
      ) : (
        <input
          type="text"
          required={required}
          value={value || ''}
          onFocus={() => searchLocations(value || '')}
          onChange={(e) => {
            onChange(e.target.value);
            searchLocations(e.target.value);
          }}
          placeholder={placeholder}
          className={`${className} ${showIcon ? 'pl-10 pr-8' : 'px-4 pr-8'}`}
          style={inputStyle}
        />
      )}

      {/* Loading or Clear Indicator */}
      <div
        className={`absolute right-2.5 ${
          multiline ? 'top-2.5' : 'top-1/2 -translate-y-1/2'
        } flex items-center`}
      >
        {loading ? (
          <Loader2
            size={15}
            className="animate-spin opacity-60"
            style={{ color: colors.primary }}
          />
        ) : value ? (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setSuggestions([]);
              setOpen(false);
            }}
            className="p-0.5 rounded opacity-50 hover:opacity-100 cursor-pointer"
            style={{ color: colors.text }}
            title="Clear"
          >
            <X size={14} />
          </button>
        ) : null}
      </div>

      {/* Suggestions Dropdown */}
      {open && suggestions.length > 0 && (
        <div
          className="absolute left-0 right-0 z-50 mt-1 rounded-lg border shadow-xl max-h-60 overflow-y-auto"
          style={{
            backgroundColor: dropdownBg,
            borderColor: dropdownBorder,
          }}
        >
          {suggestions.map((item, idx) => (
            <button
              key={`${item.title}-${idx}`}
              type="button"
              onClick={() => handleSelect(item)}
              className="w-full text-left px-3 py-2.5 flex items-start gap-2.5 transition-colors cursor-pointer border-b last:border-b-0"
              style={{
                borderColor: dropdownBorder,
                color: colors.text,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = hoverBg;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <MapPin
                size={15}
                className="mt-0.5 shrink-0"
                style={{ color: colors.primary || '#004bfe' }}
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">
                  {item.title}
                </div>
                {item.subtitle && (
                  <div
                    className="text-[11px] truncate opacity-70"
                    style={{ color: colors.textSecondary || colors.text }}
                  >
                    {item.subtitle}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default LocationAutocomplete;
