const VIRGINIA_MAP_URL =
  'https://www.openstreetmap.org/export/embed.html?bbox=-83.675%2C36.54%2C-75.242%2C39.467&layer=mapnik';

export function VirginiaMap() {
  return (
    <div
      data-testid="virginia-map-container"
      className="w-full h-[380px] sm:h-[440px] min-h-[240px] bg-[#EFECE6] border border-black/[0.08] overflow-hidden"
    >
      <iframe
        title="OpenStreetMap — Virginia, USA"
        src={VIRGINIA_MAP_URL}
        className="w-full h-full border-0 block"
        referrerPolicy="strict-origin-when-cross-origin"
        loading="lazy"
        allowFullScreen
      />
    </div>
  );
}
