import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type TourFeedbackModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (feeling: 'interested' | 'not_interested' | 'unsure', notes?: string) => Promise<void>;
  isSubmitting: boolean;
  listingAddress: string;
};

export function TourFeedbackModal({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
  listingAddress,
}: TourFeedbackModalProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [feeling, setFeeling] = useState<'interested' | 'not_interested' | 'unsure' | ''>('');
  const [notes, setNotes] = useState('');

  const handleSubmit = async () => {
    if (!feeling) return;
    await onSubmit(feeling, notes);
    setFeeling('');
    setNotes('');
  };

  const handleClose = (v: boolean) => {
    if (!v) {
      setFeeling('');
      setNotes('');
    }
    onOpenChange(v);
  };

  const OptionRow = ({ value, label }: { value: 'interested' | 'not_interested' | 'unsure'; label: string }) => (
    <Pressable onPress={() => setFeeling(value)}>
      <View style={[styles.option, { borderColor: feeling === value ? palette.primary : palette.border }]}>
        <View pointerEvents="none">
          <RadioGroupItem value={value} />
        </View>
        <Text style={{ fontSize: 14, color: palette.text, flex: 1 }}>{label}</Text>
      </View>
    </Pressable>
  );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tour Feedback</DialogTitle>
          <DialogDescription>Share your thoughts on {listingAddress}</DialogDescription>
        </DialogHeader>

        <View style={{ gap: 16 }}>
          <View style={{ gap: 10 }}>
            <Label>How did the home feel in person?</Label>
            <RadioGroup value={feeling} onValueChange={(v) => setFeeling(v as typeof feeling)}>
              <OptionRow value="interested" label="Interested" />
              <OptionRow value="not_interested" label="Not interested" />
              <OptionRow value="unsure" label="Unsure" />
            </RadioGroup>
          </View>

          <View>
            <Label>Any additional thoughts? (optional)</Label>
            <Textarea value={notes} onChangeText={setNotes} placeholder="Share details about your experience..." />
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
          <Button variant="outline" onPress={() => handleClose(false)} disabled={isSubmitting} title="Cancel" />
          <Button onPress={handleSubmit} disabled={!feeling || isSubmitting} loading={isSubmitting} title="Submit Feedback" />
        </View>
      </DialogContent>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});