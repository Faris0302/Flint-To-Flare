import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useCart } from '../context/CartContext';
import type { AtelierFinishId, AtelierModelId } from '../types/store';
import { FINISH_PALETTE } from '../three/atelierModels';
import { AtelierCanvas, type CameraPresetId } from '../components/AtelierCanvas';
import { formatCurrency } from '../utils/catalog';

const MODEL_META: Record<
  AtelierModelId,
  { label: string; productId: string; specLine: string }
> = {
  ring: {
    label: 'Aurelia Signet Ring',
    productId: 'ftf-jwl-01',
    specLine: '18k Vermeil · Faceted Black Onyx · 6-Part Assembly',
  },
  vessel: {
    label: 'Fluted Brass Taper',
    productId: 'ftf-hom-01',
    specLine: 'Sand-Cast Brass · Radial Flutes · Beeswax Taper',
  },
  paddle: {
    label: 'Apex T700 Paddle',
    productId: 'ftf-spt-01',
    specLine: 'Toray T700 Carbon · 16 mm Core · 40-Hole Ball',
  },
};

const FINISH_OPTIONS: AtelierFinishId[] = ['brass', 'obsidian', 'sterling'];
const CAMERA_OPTIONS: { id: CameraPresetId; label: string }[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'top', label: 'Top' },
  { id: 'profile', label: 'Profile' },
];

export function AtelierPage() {
  const [searchParams] = useSearchParams();
  const initialModelParam = searchParams.get('model');
  const initialModel: AtelierModelId =
    initialModelParam === 'vessel' || initialModelParam === 'paddle'
      ? initialModelParam
      : 'ring';

  const { addToCart } = useCart();
  const [modelId, setModelId] = useState<AtelierModelId>(initialModel);
  const [finishId, setFinishId] = useState<AtelierFinishId>('brass');
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('hero');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const activeMeta = MODEL_META[modelId];
  const linkedProduct =
    PRODUCTS.find((p) => p.id === activeMeta.productId) ?? PRODUCTS[0]!;

  return (
    <section
      aria-label="Interactive 3D Atelier"
      className="relative w-full h-[calc(100vh-64px)] min-h-[600px] overflow-hidden bg-[#161514]"
    >
      {/* Full-viewport 3D WebGL Canvas */}
      <AtelierCanvas
        modelId={modelId}
        finishId={finishId}
        explodeAmount={explodeAmount}
        cameraPreset={cameraPreset}
        presetTrigger={presetTrigger}
      />

      {/* Minimal Top-Left Title / Spec Badge (Solid/RGBA backing, zero backdrop-filter over WebGL) */}
      <div className="absolute top-5 left-5 z-10 bg-[#1B1918]/92 border border-white/15 px-4 py-3 text-white max-w-xs sm:max-w-sm pointer-events-auto">
        <p className="text-[11px] font-medium text-[#F0C89B]">
          Interactive 3D Forge · Drag to Orbit · Scroll to Zoom
        </p>
        <h1 className="font-display text-2xl font-semibold text-white leading-tight mt-0.5">
          {activeMeta.label}
        </h1>
        <p className="text-xs text-white/75 mt-1">{activeMeta.specLine}</p>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-20 w-[min(1060px,95vw)] transition-transform duration-300 ${
          dockCollapsed ? 'translate-y-[calc(100%+20px)]' : 'translate-y-0'
        }`}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            aria-expanded={!dockCollapsed}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-[#1B1918]/95 hover:bg-[#2B2826] border border-white/15 border-b-0 cursor-pointer transition-transform ${
              dockCollapsed ? '-translate-y-[56px]' : ''
            }`}
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>
        </div>

        <div className="bg-[#1B1918]/95 border border-white/15 px-5 py-3.5 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Model Switcher */}
          <div className="space-y-1.5 shrink-0">
            <span className="block text-[11px] font-medium text-white/65">
              Object
            </span>
            <div className="flex items-center gap-1.5">
              {(Object.keys(MODEL_META) as AtelierModelId[]).map((id) => {
                const active = modelId === id;
                const shortLabel =
                  id === 'ring'
                    ? 'Signet Ring'
                    : id === 'vessel'
                      ? 'Brass Vessel'
                      : 'Paddle';
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setModelId(id)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#B85D19] text-white'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Finishes */}
          <div className="space-y-1.5 shrink-0">
            <span className="block text-[11px] font-medium text-white/65">
              Finish
            </span>
            <div className="flex items-center gap-2.5">
              {FINISH_OPTIONS.map((fId) => {
                const pal = FINISH_PALETTE[fId];
                const active = finishId === fId;
                return (
                  <button
                    key={fId}
                    type="button"
                    onClick={() => setFinishId(fId)}
                    aria-label={`Select ${pal.label} finish`}
                    aria-pressed={active}
                    title={pal.label}
                    className={`w-7 h-7 shrink-0 rounded-full border-2 cursor-pointer transition-transform ${
                      active
                        ? 'border-[#B85D19] scale-110'
                        : 'border-white/30 hover:scale-105'
                    }`}
                    style={{ backgroundColor: pal.swatch }}
                  />
                );
              })}
            </div>
          </div>

          {/* Camera Presets */}
          <div className="space-y-1.5 shrink-0">
            <span className="block text-[11px] font-medium text-white/65">
              Camera
            </span>
            <div className="flex items-center gap-1.5">
              {CAMERA_OPTIONS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => {
                    setCameraPreset(cam.id);
                    setPresetTrigger((n) => n + 1);
                  }}
                  className={`px-2.5 py-1.5 text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    cameraPreset === cam.id && presetTrigger > 0
                      ? 'bg-white text-[#141413]'
                      : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>
          </div>

          {/* Exploded View Slider */}
          <div className="w-full lg:w-36 space-y-1.5 shrink-0">
            <div className="flex items-center justify-between text-[11px] text-white/65">
              <label htmlFor="explode-slider">Explode</label>
              <span className="font-mono tabular-nums text-white/90">
                {Math.round(explodeAmount * 100)}%
              </span>
            </div>
            <input
              id="explode-slider"
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={explodeAmount}
              onChange={(e) => setExplodeAmount(Number(e.target.value))}
              className="w-full accent-[#B85D19] cursor-pointer"
            />
          </div>

          {/* Add to Bag CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => addToCart(linkedProduct)}
              className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#B85D19] hover:bg-[#9D4D12] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add Piece · {formatCurrency(linkedProduct.price)}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
