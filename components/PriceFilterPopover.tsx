import { useState, useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LISTING_LIMITS } from '@/src/lib/listing-validation';

const PRICE_PRESETS = [
  { label: 'Under $1M', min: null as number | null, max: 999999 },
  { label: '$1M–$1.5M', min: 1_000_000, max: 1_500_000 },
  { label: '$1.5M–$2M', min: 1_500_000, max: 2_000_000 },
  { label: '$2M+', min: 2_000_000, max: null as number | null },
] as const;

function formatPriceDisplay(value: number | null): string {
  if (value === null) return '';
  return value.toLocaleString('en-US');
}

function parsePriceInput(raw: string): number | null {
  const cleaned = raw.replace(/[^0-9]/g, '');
  if (!cleaned) return null;
  const num = parseInt(cleaned, 10);
  return Number.isFinite(num) ? num : null;
}

function getPriceLabel(min: number | null, max: number | null): string {
  if (min === null && max === null) return 'Any Price';
  for (const p of PRICE_PRESETS) {
    if (p.min === min && p.max === max) return p.label;
  }
  const fmtMin = min !== null ? `$${(min / 1_000_000).toFixed(min % 1_000_000 === 0 ? 0 : 1)}M` : '';
  const fmtMax = max !== null ? `$${(max / 1_000_000).toFixed(max % 1_000_000 === 0 ? 0 : 1)}M` : '';
  if (min !== null && max !== null) {
    const showFull = min < 100_000 || max < 100_000;
    if (showFull) {
      return `$${min.toLocaleString()}–$${max.toLocaleString()}`;
    }
    return `${fmtMin}–${fmtMax}`;
  }
  if (min !== null) return `${fmtMin}+`;
  return `Up to ${fmtMax}`;
}

export type PriceFilterPopoverProps = {
  appliedMin: number | null;
  appliedMax: number | null;
  onApply: (min: number | null, max: number | null) => void;
};

export function PriceFilterPopover({ appliedMin, appliedMax, onApply }: PriceFilterPopoverProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [open, setOpen] = useState(false);
  const [draftMin, setDraftMin] = useState<number | null>(appliedMin);
  const [draftMax, setDraftMax] = useState<number | null>(appliedMax);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        setDraftMin(appliedMin);
        setDraftMax(appliedMax);
      }
      setOpen(nextOpen);
    },
    [appliedMin, appliedMax],
  );

  const validationError = useMemo(() => {
    const { min: CAP_MIN, max: CAP_MAX } = LISTING_LIMITS.price;
    if (draftMin !== null && draftMin < CAP_MIN) return `Min must be ≥ $${CAP_MIN.toLocaleString()}`;
    if (draftMax !== null && draftMax > CAP_MAX) return `Max must be ≤ $${CAP_MAX.toLocaleString()}`;
    if (draftMin !== null && draftMin < 0) return 'Min must be ≥ 0';
    if (draftMax !== null && draftMax < 0) return 'Max must be ≥ 0';
    if (draftMin !== null && draftMax !== null && draftMin > draftMax) return 'Min must be ≤ Max';
    return null;
  }, [draftMin, draftMax]);

  const activePresetIndex = useMemo(() => {
    return PRICE_PRESETS.findIndex((p) => p.min === draftMin && p.max === draftMax);
  }, [draftMin, draftMax]);

  const handleApply = () => {
    if (validationError) return;
    onApply(draftMin, draftMax);
    setOpen(false);
  };

  const handleClear = () => {
    setDraftMin(null);
    setDraftMax(null);
    onApply(null, null);
    setOpen(false);
  };

  const handlePresetClick = (preset: (typeof PRICE_PRESETS)[number]) => {
    setDraftMin(preset.min);
    setDraftMax(preset.max);
  };

  const isActive = appliedMin !== null || appliedMax !== null;

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button variant={isActive ? 'secondary' : 'outline'} size="sm">
          <Text style={{ fontSize: 15, fontWeight: '600' }}>$</Text>
          <Text style={{ fontSize: 14, color: palette.text, fontWeight: '500' }}>{getPriceLabel(appliedMin, appliedMax)}</Text>
        </Button>
      </PopoverTrigger>

      <PopoverContent style={styles.panel}>
        <View style={styles.grid2}>
          <View style={styles.field}>
            <Text style={[styles.lab, { color: palette.icon }]}>Min Price</Text>
            <View style={styles.inputWrap}>
              <Text style={[styles.dollar, { color: palette.icon }]}>$</Text>
              <Input
                style={styles.inputPad}
                keyboardType="number-pad"
                placeholder="No min"
                value={formatPriceDisplay(draftMin)}
                onChangeText={(t) => setDraftMin(parsePriceInput(t))}
              />
            </View>
          </View>
          <View style={styles.field}>
            <Text style={[styles.lab, { color: palette.icon }]}>Max Price</Text>
            <View style={styles.inputWrap}>
              <Text style={[styles.dollar, { color: palette.icon }]}>$</Text>
              <Input
                style={styles.inputPad}
                keyboardType="number-pad"
                placeholder="No max"
                value={formatPriceDisplay(draftMax)}
                onChangeText={(t) => setDraftMax(parsePriceInput(t))}
              />
            </View>
          </View>
        </View>

        {validationError ? <Text style={{ color: palette.destructive, fontSize: 12 }}>{validationError}</Text> : null}

        <Text style={[styles.lab, { color: palette.icon, marginTop: 4 }]}>Quick Select</Text>
        <View style={styles.chips}>
          {PRICE_PRESETS.map((preset, idx) => (
            <Pressable
              key={preset.label}
              onPress={() => handlePresetClick(preset)}
              style={[
                styles.chip,
                {
                  borderColor: activePresetIndex === idx ? palette.primary : palette.border,
                  backgroundColor: activePresetIndex === idx ? `${palette.primary}18` : scheme === 'light' ? '#FFFFFF' : palette.card,
                },
              ]}>
              <Text
                style={{
                  fontSize: 12,
                  color: activePresetIndex === idx ? palette.primary : palette.icon,
                }}>
                {preset.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.actions}>
          <Button variant="ghost" size="sm" onPress={handleClear} title="Clear" />
          <Button size="sm" onPress={handleApply} disabled={!!validationError} title="Apply" />
        </View>
      </PopoverContent>
    </Popover>
  );
}

const styles = StyleSheet.create({
  panel: { width: 300, padding: 16, gap: 10 },
  grid2: { flexDirection: 'row', gap: 8 },
  field: { flex: 1, minWidth: 0 },
  lab: { fontSize: 11, fontWeight: '600', marginBottom: 6 },
  inputWrap: { position: 'relative', justifyContent: 'center' },
  dollar: { position: 'absolute', left: 10, zIndex: 1, fontSize: 12 },
  inputPad: { paddingLeft: 22, minHeight: 40 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
});
