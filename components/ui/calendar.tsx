import { Text, View } from 'react-native';

/** Placeholder: wire `react-native-calendars` or native picker when needed. */
export function Calendar(_props: { mode?: string; selected?: Date; onSelect?: (d: Date | undefined) => void }) {
  return (
    <View>
      <Text>Calendar</Text>
    </View>
  );
}

export function CalendarDayButton(_props: { day?: { date: Date } }) {
  return null;
}
