import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { HOME_TYPES, type HomeTypeValue } from '@/src/lib/listing-enums';

export type HomeTypeFilterPopoverProps = {
  selected: HomeTypeValue[];
  onApply: (types: HomeTypeValue[]) => void;
};

export function HomeTypeFilterPopover({ selected, onApply }: HomeTypeFilterPopoverProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [open, setOpen] = useState(false);
  const ALL_VALUES = useMemo(() => HOME_TYPES.map((t) => t.value) as unknown as HomeTypeValue[], []);
  const selectedRef = useRef(selected);
  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  const normalise = (arr: HomeTypeValue[]): HomeTypeValue[] =>
    arr.length === 0 || arr.length === HOME_TYPES.length ? [...ALL_VALUES] : arr;

  const [draft, setDraft] = useState<HomeTypeValue[]>(() => normalise(selected));

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    if (nextOpen) {
      const s = selectedRef.current;
      setDraft(s.length === 0 || s.length === HOME_TYPES.length ? [...ALL_VALUES] : [...s]);
    }
    setOpen(nextOpen);
  }, [ALL_VALUES]);

  const allSelected = draft.length === HOME_TYPES.length;

  const handleToggle = (value: HomeTypeValue) => {
    setDraft((prev) => {
      const included = prev.includes(value);
      if (included) {
        if (prev.length <= 1) return prev;
        return prev.filter((v) => v !== value);
      }
      return [...prev, value];
    });
  };

  const handleSelectAll = () => {
    setDraft([...ALL_VALUES]);
  };

  const handleApply = () => {
    onApply(allSelected ? [] : draft);
    setOpen(false);
  };

  const handleClear = () => {
    setDraft([...ALL_VALUES]);
    onApply([]);
    setOpen(false);
  };

  const triggerLabel = useMemo(() => {
    if (selected.length === 0 || selected.length === HOME_TYPES.length) {
      return 'All Home Types';
    }
    if (selected.length === 1) {
      const match = HOME_TYPES.find((t) => t.value === selected[0]);
      return match?.label ?? '1 type';
    }
    return `${selected.length} types`;
  }, [selected]);

  const isActive = selected.length > 0 && selected.length < HOME_TYPES.length;

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button variant={isActive ? 'secondary' : 'outline'} size="sm">
          <Ionicons name="home-outline" size={16} color={palette.text} />
          <Text style={{ fontSize: 14, color: palette.text, fontWeight: '500' }}>{triggerLabel}</Text>
          <Ionicons name="chevron-down" size={14} color={palette.icon} />
        </Button>
      </PopoverTrigger>

      <PopoverContent style={styles.panel}>
        <Pressable style={styles.row} onPress={() => handleSelectAll()}>
          <Checkbox checked={allSelected} onCheckedChange={() => handleSelectAll()} />
          <Text style={[styles.bold, { color: palette.text }]}>All Home Types</Text>
        </Pressable>

        <View style={[styles.divider, { backgroundColor: palette.border }]} />

        {HOME_TYPES.map((type) => (
          <Pressable key={type.value} style={styles.row} onPress={() => handleToggle(type.value)}>
            <Checkbox checked={draft.includes(type.value)} onCheckedChange={() => handleToggle(type.value)} />
            <Text style={{ fontSize: 14, color: palette.text }}>{type.label}</Text>
          </Pressable>
        ))}

        <View style={[styles.actions, { borderTopColor: palette.border }]}>
          <Button variant="ghost" size="sm" onPress={handleClear} title="Clear" />
          <Button size="sm" onPress={handleApply} title="Apply" />
        </View>
      </PopoverContent>
    </Popover>
  );
}

const styles = StyleSheet.create({
  panel: { width: 280, padding: 16, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  bold: { fontSize: 14, fontWeight: '600' },
  divider: { height: 1, marginVertical: 4 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 8,
  },
});
