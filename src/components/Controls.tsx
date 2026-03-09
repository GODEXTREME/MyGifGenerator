'use client';

import { useState } from 'react';
import { GifSettings, BgEngine } from '@/lib/types';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';

interface ControlsProps {
  settings: GifSettings;
  onChange: (partial: Partial<GifSettings>) => void;
}

function SliderRow({
  label,
  value,
  unit,
  min,
  max,
  step,
  displayValue,
  onValueChange,
}: {
  label: string;
  value: number;
  unit?: string;
  min: number;
  max: number;
  step: number;
  displayValue?: string;
  onValueChange: (v: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm">{label}</Label>
        <span className="text-sm text-muted-foreground tabular-nums">
          {displayValue ?? `${value}${unit ?? ''}`}
        </span>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => onValueChange(v)}
        className="w-full"
      />
    </div>
  );
}

function DelayInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [inputValue, setInputValue] = useState(String(value));

  const commit = () => {
    const parsed = parseInt(inputValue, 10);
    if (!isNaN(parsed)) {
      const clamped = Math.max(1, Math.min(9999, parsed));
      onChange(clamped);
      setInputValue(String(clamped));
    } else {
      setInputValue(String(value));
    }
  };

  // Keep input in sync when slider moves
  const handleSlider = (v: number) => {
    onChange(v);
    setInputValue(String(v));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label className="text-sm shrink-0">Delay por frame</Label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            min={1}
            max={9999}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && commit()}
            className="w-20 rounded-md border border-input bg-background px-2 py-1 text-sm text-right tabular-nums focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <span className="text-sm text-muted-foreground">ms</span>
        </div>
      </div>
      <Slider
        min={50}
        max={3000}
        step={50}
        value={[Math.min(value, 3000)]}
        onValueChange={([v]) => handleSlider(v)}
        className="w-full"
      />
    </div>
  );
}

export function Controls({ settings, onChange }: ControlsProps) {
  const qualityLabel =
    settings.quality <= 5
      ? 'Melhor'
      : settings.quality <= 10
      ? 'Boa'
      : settings.quality <= 15
      ? 'Rápida'
      : 'Mais rápida';

  return (
    <div className="space-y-4">
      <DelayInput
        value={settings.delay}
        onChange={(v) => onChange({ delay: v })}
      />
      <Separator />
      <SliderRow
        label="Largura"
        value={settings.width}
        unit="px"
        min={50}
        max={800}
        step={10}
        onValueChange={(v) => onChange({ width: v })}
      />
      <SliderRow
        label="Altura"
        value={settings.height}
        unit="px"
        min={50}
        max={800}
        step={10}
        onValueChange={(v) => onChange({ height: v })}
      />
      <Separator />
      <SliderRow
        label="Qualidade"
        value={settings.quality}
        min={1}
        max={20}
        step={1}
        displayValue={`${qualityLabel} (${settings.quality})`}
        onValueChange={(v) => onChange({ quality: v })}
      />
      <Separator />
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label className="text-sm">Remover fundo</Label>
            <p className="text-xs text-muted-foreground">
              Torna o fundo da imagem transparente
            </p>
          </div>
          <Switch
            checked={settings.removeBackground}
            onCheckedChange={(v) => onChange({ removeBackground: v })}
          />
        </div>
        {settings.removeBackground && (
          <div className="space-y-3 pl-1">
            {/* Engine selector */}
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide">Motor</Label>
              <div className="grid grid-cols-2 gap-1.5">
                {([
                  { value: 'ai', label: '✨ IA', desc: 'Preciso, mais lento' },
                  { value: 'color', label: '🎨 Cor', desc: 'Rápido, fundo sólido' },
                ] as { value: BgEngine; label: string; desc: string }[]).map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => onChange({ bgEngine: opt.value })}
                    className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                      settings.bgEngine === opt.value
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-border text-muted-foreground hover:border-primary/40'
                    }`}
                  >
                    <div className="text-sm font-medium">{opt.label}</div>
                    <div className="text-xs opacity-70">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            {/* Threshold — only for color engine */}
            {settings.bgEngine === 'color' && (
              <SliderRow
                label="Tolerância"
                value={settings.backgroundThreshold}
                min={5}
                max={120}
                step={5}
                displayValue={`${settings.backgroundThreshold}`}
                onValueChange={(v) => onChange({ backgroundThreshold: v })}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
