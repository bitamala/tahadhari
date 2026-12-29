import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { BOX, waterways, shore } from './risk';
import type { LatLon } from './geo';

interface Props {
  home: LatLon | null;
  target?: LatLon | null;
  onPick?: (p: LatLon) => void;
  label: string;
}

const dot = (cls: string) => L.divIcon({ className: `pin ${cls}`, iconSize: [26, 26], iconAnchor: [13, 13] });

export default function MapView({ home, target, onPick, label }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const pick = useRef(onPick);
  pick.current = onPick;

  useEffect(() => {
    const m = L.map(el.current!, {
      center: home ?? [-3.395, 29.137],
      zoom: home ? 16 : 14,
      minZoom: 12,
      maxZoom: 18,
      maxBounds: [
        [BOX.s - 0.03, BOX.w - 0.03],
        [BOX.n + 0.03, BOX.e + 0.03],
      ],
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(m);
    // Rivers and the lake shore are drawn from the app's own data, so they show even without tiles.
    for (const w of waterways) L.polyline(w.line, { color: '#2f8fae', weight: w.kind === 'river' ? 4 : 2.5, opacity: 0.85 }).addTo(m);
    for (const l of shore) L.polyline(l, { color: '#2f8fae', weight: 3, opacity: 0.6, dashArray: '6 6' }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    m.on('click', (e) => pick.current?.([e.latlng.lat, e.latlng.lng]));
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
    // The map is created once; markers are updated below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = map.current;
    const g = layer.current;
    if (!m || !g) return;
    g.clearLayers();
    if (home) L.marker(home, { icon: dot('pin-home'), keyboard: false }).addTo(g);
    if (target) {
      L.marker(target, { icon: dot('pin-safe'), keyboard: false }).addTo(g);
      if (home) {
        L.polyline([home, target], { color: '#3B3A5E', weight: 3, dashArray: '4 8' }).addTo(g);
        m.fitBounds(L.latLngBounds([home, target]).pad(0.35), { maxZoom: 17 });
      }
    } else if (home) {
      m.setView(home, Math.max(m.getZoom(), 16));
    }
  }, [home, target]);

  return <div ref={el} className="map" role="application" aria-label={label} />;
}
