import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type MultifamilyFieldsProps = {
  totalUnits: string;
  saleScope: string;
  unitLabel: string;
  onTotalUnitsChange: (value: string) => void;
  onSaleScopeChange: (value: string) => void;
  onUnitLabelChange: (value: string) => void;
  errors?: Record<string, string>;
  showBackfillWarning?: boolean;
};

export function MultifamilyFields({
  totalUnits,
  saleScope,
  unitLabel,
  onTotalUnitsChange,
  onSaleScopeChange,
  onUnitLabelChange,
  errors = {},
  showBackfillWarning = false,
}: MultifamilyFieldsProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  return (
    <View style={[styles.box, { borderColor: palette.border, backgroundColor: palette.muted }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.h4, { color: palette.text }]}>Multi-Family Details</Text>
        {showBackfillWarning ? (
          <View style={styles.warn}>
            <Ionicons name="alert-circle-outline" size={14} color={palette.warning} />
            <Text style={[styles.warnText, { color: palette.warning }]}>Add Multi-Family details (required)</Text>
          </View>
        ) : null}
      </View>

      <View>
        <Label>Total units in building *</Label>
        <Select value={totalUnits} onValueChange={onTotalUnitsChange}>
          <SelectTrigger style={errors.multifamily_total_units ? { borderColor: palette.destructive } : undefined}>
            <SelectValue placeholder="Select unit count" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="2">2</SelectItem>
            <SelectItem value="3">3</SelectItem>
            <SelectItem value="4">4</SelectItem>
          </SelectContent>
        </Select>
        {errors.multifamily_total_units ? (
          <Text style={[styles.err, { color: palette.destructive }]}>{errors.multifamily_total_units}</Text>
        ) : null}
      </View>

      <View>
        <Label>What is being sold? *</Label>
        <RadioGroup value={saleScope} onValueChange={onSaleScopeChange}>
          <Pressable style={styles.radioRow} onPress={() => onSaleScopeChange('entire_property')}>
            <View pointerEvents="none">
              <RadioGroupItem value="entire_property" />
            </View>
            <Text style={[styles.radioLabel, { color: palette.text }]}>Entire property (all units)</Text>
          </Pressable>
          <Pressable style={styles.radioRow} onPress={() => onSaleScopeChange('single_unit')}>
            <View pointerEvents="none">
              <RadioGroupItem value="single_unit" />
            </View>
            <Text style={[styles.radioLabel, { color: palette.text }]}>Single unit within the building</Text>
          </Pressable>
        </RadioGroup>
        {errors.multifamily_sale_scope ? (
          <Text style={[styles.err, { color: palette.destructive }]}>{errors.multifamily_sale_scope}</Text>
        ) : null}
      </View>

      {saleScope === 'single_unit' ? (
        <View>
          <Label nativeID="multifamily_unit_label">Unit label *</Label>
          <Input
            nativeID="multifamily_unit_label"
            value={unitLabel}
            onChangeText={onUnitLabelChange}
            placeholder="Unit 2, Apt 3B"
            maxLength={20}
            style={errors.multifamily_unit_label ? { borderColor: palette.destructive } : undefined}
          />
          {errors.multifamily_unit_label ? (
            <Text style={[styles.err, { color: palette.destructive }]}>{errors.multifamily_unit_label}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    padding: 14,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  h4: { fontSize: 14, fontWeight: '700' },
  warn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  warnText: { fontSize: 12 },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  radioLabel: { fontSize: 14, flex: 1 },
  err: { fontSize: 13, marginTop: 4 },
});
