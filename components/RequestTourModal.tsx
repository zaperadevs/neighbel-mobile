import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { EmailVerificationBanner } from '@/components/EmailVerificationBanner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useBuyerTourConflictCheck } from '@/hooks/useBuyerTourConflictCheck';
import { useToast } from '@/hooks/use-toast';
import { formatPrice } from '@/src/lib/format-price';
import { isDateTimeInPast } from '@/src/lib/tour-date-utils';

/** Minimal listing shape for the tour modal copy. */
export type TourModalListing = {
  id: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number;
};

export type TimeSlot = { date: string; time: string };

export type RequestTourModalProps = {
  listing: TourModalListing | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { proposedTimes: { date: string; time: string }[]; message?: string }) => Promise<void>;
};

export function RequestTourModal({ listing, open, onOpenChange, onSubmit }: RequestTourModalProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const { isEmailVerified } = useAuth();
  const { toast } = useToast();
  const [slots, setSlots] = useState<TimeSlot[]>([{ date: '', time: '' }]);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showVerificationBanner, setShowVerificationBanner] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const { warnings, checkSlot, clearWarnings } = useBuyerTourConflictCheck();

  const addSlot = () => {
    if (slots.length < 3) {
      setSlots((prev) => [...prev, { date: '', time: '' }]);
    }
  };

  const removeSlot = (index: number) => {
    if (slots.length > 1) {
      setSlots((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const updateSlot = (index: number, field: 'date' | 'time', value: string) => {
    setSlots((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
    setErrors([]);

    const prev = slots[index];
    const updatedSlot = { ...prev, [field]: value };
    if (updatedSlot.date && updatedSlot.time) {
      void checkSlot(index, updatedSlot.date, updatedSlot.time);
    }
  };

  const resetForm = () => {
    setSlots([{ date: '', time: '' }]);
    setMessage('');
    setShowVerificationBanner(false);
    setErrors([]);
    clearWarnings();
  };

  const handleSubmit = async () => {
    if (!isEmailVerified) {
      setShowVerificationBanner(true);
      toast({
        title: 'Email verification required',
        description: 'Please verify your email before requesting a tour.',
        variant: 'destructive',
      });
      return;
    }

    const newErrors: string[] = [];
    const validSlots: TimeSlot[] = [];

    slots.forEach((slot, i) => {
      if (!slot.date || !slot.time) {
        newErrors.push(`Time option ${i + 1}: date and time are required`);
        return;
      }
      if (isDateTimeInPast(slot.date, slot.time)) {
        newErrors.push(`Time option ${i + 1}: must be in the future`);
        return;
      }
      const maxD = new Date();
      maxD.setFullYear(maxD.getFullYear() + 1);
      maxD.setHours(23, 59, 59, 999);
      const [y, m, d] = slot.date.split('-').map(Number);
      const selected = new Date(y, m - 1, d);
      if (selected > maxD) {
        newErrors.push(`Time option ${i + 1}: date must be within 1 year`);
        return;
      }
      validSlots.push(slot);
    });

    if (validSlots.length === 0 && newErrors.length === 0) {
      newErrors.push('At least one time option is required');
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors([]);

    try {
      await onSubmit({
        proposedTimes: validSlots,
        message: message || undefined,
      });
      resetForm();
    } catch (err: unknown) {
      console.error('Tour request submission failed:', err);
      if (err && typeof err === 'object' && 'message' in err && (err as { message: string }).message === 'PAST_DATETIME') {
        setErrors(['Please choose a future date and time.']);
      } else {
        toast({
          title: 'Something went wrong',
          description: 'Failed to submit tour request. Please try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!listing) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16 }}>
          <DialogHeader>
            <DialogTitle style={{ fontSize: 20 }}>Request a Tour</DialogTitle>
            <DialogDescription>
              {listing.address}, {listing.city}
              {listing.state ? `, ${listing.state}` : ''}
              {listing.zipCode ? ` ${listing.zipCode}` : ''} · {formatPrice(listing.price)}
            </DialogDescription>
          </DialogHeader>

          {showVerificationBanner ? (
            <EmailVerificationBanner blockedAction="request a tour" onDismiss={() => setShowVerificationBanner(false)} />
          ) : null}

          <View style={{ gap: 12 }}>
            <Label>
              <View style={styles.labelRow}>
                <Ionicons name="calendar-outline" size={16} color={palette.icon} />
                <Text style={{ fontWeight: '600', color: palette.text }}>Proposed Times (up to 3)</Text>
              </View>
            </Label>

            {slots.map((slot, i) => (
              <View key={i} style={styles.slotOuter}>
                <View style={styles.slotGrid}>
                  <Input
                    placeholder="Date YYYY-MM-DD"
                    value={slot.date}
                    onChangeText={(v) => updateSlot(i, 'date', v)}
                  />
                  <Input placeholder="Time" value={slot.time} onChangeText={(v) => updateSlot(i, 'time', v)} />
                </View>
                {slots.length > 1 ? (
                  <Button variant="ghost" size="icon" onPress={() => removeSlot(i)}>
                    <Ionicons name="close" size={20} color={palette.icon} />
                  </Button>
                ) : null}
              </View>
            ))}

            {warnings.length > 0 ? (
              <View style={{ gap: 8 }}>
                {warnings.map((w) => (
                  <View
                    key={w.slotIndex}
                    style={[styles.warnBox, { borderColor: `${palette.warning}66`, backgroundColor: `${palette.warning}18` }]}>
                    <Ionicons name="warning-outline" size={18} color={palette.warning} style={{ marginTop: 2 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '600', color: palette.text }}>{w.message}</Text>
                      {w.suggestions.length > 0 ? (
                        <Text style={{ marginTop: 4, color: palette.icon, fontSize: 13 }}>
                          Try {w.suggestions.join(' or ')} instead?
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            {slots.length < 3 ? (
              <Button variant="outline" size="sm" onPress={addSlot}>
                <Ionicons name="add" size={16} color={palette.text} />
                <Text style={{ fontWeight: '600' }}>Add another time</Text>
              </Button>
            ) : null}

            {errors.length > 0 ? (
              <View style={[styles.errBox, { backgroundColor: `${palette.destructive}14` }]}>
                {errors.map((err, idx) => (
                  <Text key={idx} style={{ color: palette.destructive, fontSize: 13 }}>
                    {err}
                  </Text>
                ))}
              </View>
            ) : null}

            <View>
              <Label>
                <View style={styles.labelRow}>
                  <Ionicons name="chatbubble-outline" size={16} color={palette.icon} />
                  <Text style={{ fontWeight: '600', color: palette.text }}>Message to Agent (optional)</Text>
                </View>
              </Label>
              <Textarea value={message} onChangeText={setMessage} placeholder="Any special requests or notes for the agent..." />
            </View>
          </View>

          <DialogFooter style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            <Button variant="outline" title="Cancel" onPress={() => onOpenChange(false)} />
            <Button variant="hero" title={isSubmitting ? 'Submitting...' : 'Submit Request'} disabled={isSubmitting} onPress={handleSubmit} />
          </DialogFooter>
        </ScrollView>
      </DialogContent>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  slotOuter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  slotGrid: { flex: 1, flexDirection: 'row', gap: 8, minWidth: 0 },
  warnBox: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  errBox: { padding: 12, borderRadius: 10 },
});
