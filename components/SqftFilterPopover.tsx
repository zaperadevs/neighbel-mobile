import { useState, useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LISTING_LIMITS } from '@/src/lib/listing-validation';

function formatSqftDisplay(value: number | null): string {
  if (value === null) return '';
  return value.toLocaleString('en-US');
}

function parseSqftInput(raw: string): number | null {
  const cleaned = raw.replace(/[^0-9]/g, '');
  if (!cleaned) return null;
  const num = parseInt(cleaned, 10);
  return Number.isFinite(num) ? num : null;
}

function getSqftLabel(min: number | null, max: number | null): string {
  if (min === null && max === null) return 'Any Sqft';
  if (min !== null && max !== null) return `${min.toLocaleString()}–${max.toLocaleString()} sqft`;
  if (min !== null) return `≥ ${min.toLocaleString()} sqft`;
  return `≤ ${max!.toLocaleString()} sqft`;
}

export type SqftFilterPopoverProps = {
  appliedMin: number | null;
  appliedMax: number | null;
  onApply: (min: number | null, max: number | null) => void;
};

export function SqftFilterPopover({ appliedMin, appliedMax, onApply }: SqftFilterPopoverProps) {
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
    const { min, max } = LISTING_LIMITS.sqft;
    if (draftMin !== null && (draftMin < min || draftMin > max))
      return `Must be between ${min.toLocaleString()} and ${max.toLocaleString()}`;
    if (draftMax !== null && (draftMax < min || draftMax > max))
      return `Must be between ${min.toLocaleString()} and ${max.toLocaleString()}`;
    if (draftMin !== null && draftMax !== null && draftMin > draftMax) return 'Min cannot be greater than Max';
    return null;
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

  const isActive = appliedMin !== null || appliedMax !== null;

  return (
    <Popover open={open} onOpenChange={(v) => handleOpenChange(v)}>
      <PopoverTrigger asChild>
        <Button variant={isActive ? 'secondary' : 'outline'} size="sm" title={getSqftLabel(appliedMin, appliedMax)} />
      </PopoverTrigger>

      <PopoverContent style={styles.panel}>
        <View style={styles.grid2}>
          <View style={styles.field}>
            <Text style={[styles.lab, { color: palette.icon }]}>Min Sqft</Text>
            <Input
              keyboardType="number-pad"
              placeholder="No min"
              value={formatSqftDisplay(draftMin)}
              onChangeText={(t) => setDraftMin(parseSqftInput(t))}
            />
          </View>
          <View style={styles.field}>
            <Text style={[styles.lab, { color: palette.icon }]}>Max Sqft</Text>
            <Input
              keyboardType="number-pad"
              placeholder="No max"
              value={formatSqftDisplay(draftMax)}
              onChangeText={(t) => setDraftMax(parseSqftInput(t))}
            />
          </View>
        </View>

        {validationError ? <Text style={{ color: palette.destructive, fontSize: 12 }}>{validationError}</Text> : null}

        <View style={styles.actions}>
          <Button variant="ghost" size="sm" onPress={handleClear} title="Clear" />
          <Button size="sm" onPress={handleApply} disabled={!!validationError} title="Apply" />
        </View>
      </PopoverContent>
    </Popover>
  );
}

const styles = StyleSheet.create({
  panel: { width: 300, padding: 16, gap: 12 },
  grid2: { flexDirection: 'row', gap: 8 },
  field: { flex: 1, minWidth: 0 },
  lab: { fontSize: 11, fontWeight: '600', marginBottom: 6 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
});
