import { Badge } from '@/components/common/Badge';
import { FieldHint, Label, NumberField, TextInput } from '@/components/common/Field';
import { Panel } from '@/components/common/Panel';
import { ResultRow } from '@/components/tools/ResultRow';
import { cn } from '@/lib/cn';
import { useReducer } from 'react';
import {
  BLACK,
  contrastRatio,
  formatHsl,
  formatRgb,
  hslToRgb,
  parseHex,
  PRESET_COLORS,
  rgbToHex,
  rgbToHsl,
  wcagRating,
  WHITE,
  type HSL,
  type RGB,
} from './color';

/**
 * RGB is the canonical color. HSL and the HEX text are stored alongside it so
 * that editing one representation never "jumps" because of rounding, and so the
 * HEX field can hold partially typed text.
 */
interface ColorState {
  rgb: RGB;
  hsl: HSL;
  hexText: string;
}

type ColorAction =
  | { type: 'rgb'; rgb: RGB }
  | { type: 'hsl'; hsl: HSL }
  | { type: 'hex'; text: string }
  | { type: 'normalizeHex' };

function fromRgb(rgb: RGB): ColorState {
  return { rgb, hsl: rgbToHsl(rgb), hexText: rgbToHex(rgb) };
}

function reducer(state: ColorState, action: ColorAction): ColorState {
  switch (action.type) {
    case 'rgb':
      return fromRgb(action.rgb);
    case 'hsl': {
      const rgb = hslToRgb(action.hsl);
      return { rgb, hsl: action.hsl, hexText: rgbToHex(rgb) };
    }
    case 'hex': {
      const rgb = parseHex(action.text);
      return rgb
        ? { rgb, hsl: rgbToHsl(rgb), hexText: action.text }
        : { ...state, hexText: action.text };
    }
    case 'normalizeHex':
      return { ...state, hexText: rgbToHex(state.rgb) };
  }
}

function ContrastRow({
  label,
  ratio,
  sample,
}: {
  label: string;
  ratio: number;
  sample: { fg: string; bg: string };
}) {
  const rating = wcagRating(ratio);
  return (
    <div className="flex items-center gap-3">
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-md text-sm font-semibold"
        style={{ color: sample.fg, backgroundColor: sample.bg }}
        aria-hidden="true"
      >
        Aa
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-zinc-800">{label}</p>
        <p className="font-mono text-xs text-zinc-500 tabular-nums">{ratio.toFixed(2)} : 1</p>
      </div>
      <Badge variant={rating.pass ? 'success' : 'danger'}>{rating.label}</Badge>
    </div>
  );
}

export default function ColorConverter() {
  const [state, dispatch] = useReducer(reducer, PRESET_COLORS[0], (hex) => fromRgb(parseHex(hex)!));
  const { rgb, hsl, hexText } = state;
  const hex = rgbToHex(rgb);
  const hexInvalid = parseHex(hexText) === null;

  const onWhite = contrastRatio(rgb, WHITE);
  const onBlack = contrastRatio(rgb, BLACK);
  const previewText = onWhite >= onBlack ? '#ffffff' : '#000000';

  const setChannel = (channel: keyof RGB, value: number) =>
    dispatch({ type: 'rgb', rgb: { ...rgb, [channel]: value } });
  const setHslPart = (part: keyof HSL, value: number) =>
    dispatch({ type: 'hsl', hsl: { ...hsl, [part]: value } });

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="space-y-4">
        <Panel title="Preview" bodyClassName="space-y-4">
          <div
            className="flex h-44 flex-col justify-end rounded-md p-4 sm:h-52"
            style={{ backgroundColor: hex, color: previewText }}
            role="img"
            aria-label={`Color preview ${hex}`}
          >
            <p className="font-mono text-lg font-semibold tracking-tight uppercase">{hex}</p>
            <p className="font-mono text-xs opacity-80">{formatRgb(rgb)}</p>
          </div>
          <div className="space-y-3">
            <p className="text-xs font-medium text-zinc-600">WCAG contrast</p>
            <ContrastRow
              label="With white text"
              ratio={onWhite}
              sample={{ fg: '#ffffff', bg: hex }}
            />
            <ContrastRow
              label="With black text"
              ratio={onBlack}
              sample={{ fg: '#000000', bg: hex }}
            />
          </div>
        </Panel>

        <Panel title="Presets">
          <div className="flex flex-wrap gap-2">
            {PRESET_COLORS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => dispatch({ type: 'rgb', rgb: parseHex(preset)! })}
                aria-label={`Use ${preset}`}
                title={preset}
                className={cn(
                  'size-8 rounded-md transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500',
                  preset === hex && 'ring-2 ring-zinc-900 ring-offset-2'
                )}
                style={{ backgroundColor: preset }}
              />
            ))}
          </div>
        </Panel>
      </div>

      <div className="space-y-4">
        <Panel
          title="Values"
          description="Edit any field - the others update instantly."
          bodyClassName="space-y-5"
        >
          <div className="flex items-start gap-3">
            <div>
              <Label htmlFor="color-picker">Picker</Label>
              <input
                id="color-picker"
                type="color"
                value={hex}
                onChange={(event) => dispatch({ type: 'hex', text: event.target.value })}
                className="h-9 w-14 cursor-pointer rounded-md bg-field p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
              />
            </div>
            <div className="min-w-0 flex-1">
              <Label htmlFor="color-hex">HEX</Label>
              <TextInput
                id="color-hex"
                value={hexText}
                invalid={hexInvalid}
                spellCheck={false}
                autoComplete="off"
                maxLength={9}
                aria-describedby={hexInvalid ? 'color-hex-error' : undefined}
                onChange={(event) => dispatch({ type: 'hex', text: event.target.value })}
                onBlur={() => dispatch({ type: 'normalizeHex' })}
                className="font-mono"
              />
              {hexInvalid && (
                <FieldHint id="color-hex-error" error>
                  Enter a 3 or 6 digit hex color, e.g. #4f46e5 or #fff.
                </FieldHint>
              )}
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              RGB
            </legend>
            <div className="grid grid-cols-3 gap-3">
              <NumberField
                id="color-r"
                label="Red"
                value={rgb.r}
                min={0}
                max={255}
                onChange={(v) => setChannel('r', v)}
              />
              <NumberField
                id="color-g"
                label="Green"
                value={rgb.g}
                min={0}
                max={255}
                onChange={(v) => setChannel('g', v)}
              />
              <NumberField
                id="color-b"
                label="Blue"
                value={rgb.b}
                min={0}
                max={255}
                onChange={(v) => setChannel('b', v)}
              />
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              HSL
            </legend>
            <div className="grid grid-cols-3 gap-3">
              <NumberField
                id="color-h"
                label="Hue"
                value={hsl.h}
                min={0}
                max={360}
                suffix="°"
                onChange={(v) => setHslPart('h', v)}
              />
              <NumberField
                id="color-s"
                label="Saturation"
                value={hsl.s}
                min={0}
                max={100}
                suffix="%"
                onChange={(v) => setHslPart('s', v)}
              />
              <NumberField
                id="color-l"
                label="Lightness"
                value={hsl.l}
                min={0}
                max={100}
                suffix="%"
                onChange={(v) => setHslPart('l', v)}
              />
            </div>
          </fieldset>
        </Panel>

        <Panel title="Copy as CSS" bodyClassName="space-y-2">
          <ResultRow label="HEX" value={hex} />
          <ResultRow label="RGB" value={formatRgb(rgb)} />
          <ResultRow label="HSL" value={formatHsl(hsl)} />
        </Panel>
      </div>
    </div>
  );
}
