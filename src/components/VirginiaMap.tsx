import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const VIRGINIA_BOUNDS: L.LatLngBoundsExpression = [
  [36.54, -83.675],
  [39.467, -75.242],
];

export function VirginiaMap() {
  const mapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mapRef.current;
    if (!container) return;

    const map = L.map(container, { scrollWheelZoom: false }).fitBounds(
      VIRGINIA_BOUNDS,
    );
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    }).addTo(map);

    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;

      event.preventDefault();
      const bounds = container.getBoundingClientRect();
      const point = L.point(
        event.clientX - bounds.left,
        event.clientY - bounds.top,
      );
      map.setZoomAround(point, map.getZoom() + (event.deltaY < 0 ? 1 : -1));
    };

    container.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      container.removeEventListener('wheel', handleWheel);
      map.remove();
    };
  }, []);

  return (
    <div
      data-testid="virginia-map-container"
      className="relative w-full h-[380px] sm:h-[440px] min-h-[240px] bg-[#EFECE6] border border-black/[0.08] overflow-hidden"
      aria-label="Map of Virginia. Hold Control and scroll to zoom."
    >
      <div ref={mapRef} className="w-full h-full" />
      <span className="absolute right-3 top-3 z-[1000] bg-white/90 px-2 py-1 text-[11px] text-[#5E5A53] shadow-sm pointer-events-none">
        Hold Ctrl and scroll to zoom
      </span>
    </div>
  );
}
