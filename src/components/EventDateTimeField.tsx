import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { createElement, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatEventDate } from '@/utils/formatEventDate';

type Props = {
  label: string;
  value: Date;
  onChange: (d: Date) => void;
};

// Colours for the picker pop-up. They follow the phone's light/dark setting and
// always use a solid background, so the picker text is readable at night.
const SHEET_COLORS = {
  light: { sheet: '#FFFFFF', text: '#0F172A', border: '#E2E8F0', muted: '#64748B' },
  dark: { sheet: '#1C1C1E', text: '#F8FAFC', border: '#38383A', muted: '#A1A1AA' },
} as const;

const ACCENT = '#0D9488';

// Date -> 'YYYY-MM-DDTHH:MM' (the format the browser picker uses)
function toInputValue(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Date and time picker that looks like the other form fields.
// Web: browser picker. Android: date dialog, then time dialog. iOS: bottom sheet with a spinner.
export function EventDateTimeField({ label, value, onChange }: Props) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = SHEET_COLORS[scheme];

  const [showIOS, setShowIOS] = useState(false);
  const [draft, setDraft] = useState(value); // iOS: value while the sheet is open

  // Don't allow past dates, but keep an existing (past) event's date valid when editing
  const now = new Date();
  const minDate = value < now ? value : now;

  // ---------- WEB ----------
  if (Platform.OS === 'web') {
    return (
      <View style={styles.field}>
        <Text style={styles.label}>{label}</Text>
        {createElement('input', {
          type: 'datetime-local',
          'aria-label': label,
          value: toInputValue(value),
          min: toInputValue(minDate),
          step: 300, // 5-minute steps
          onChange: (e: { target: { value: string } }) => {
            const d = new Date(e.target.value);
            if (!Number.isNaN(d.getTime())) onChange(d);
          },
          style: {
            width: '100%',
            boxSizing: 'border-box',
            minHeight: 44,
            padding: '10px 12px',
            borderRadius: 10,
            border: '1px solid #CBD5E1',
            backgroundColor: '#FFFFFF',
            color: '#0F172A',
            colorScheme: 'light', // keeps the calendar icon and pop-up readable on the white field
            fontSize: 15,
            fontFamily: 'inherit',
            cursor: 'pointer',
          },
        })}
      </View>
    );
  }

  // ---------- MOBILE ----------
  const openPicker = () => {
    if (Platform.OS === 'android') {
      // Android dialogs follow the system light/dark theme automatically
      DateTimePickerAndroid.open({
        value,
        mode: 'date',
        minimumDate: minDate,
        onValueChange: (_e, pickedDate) => {
          const next = new Date(value);
          next.setFullYear(pickedDate.getFullYear(), pickedDate.getMonth(), pickedDate.getDate());
          DateTimePickerAndroid.open({
            value: next,
            mode: 'time',
            is24Hour: false,
            onValueChange: (_e2, pickedTime) => {
              next.setHours(pickedTime.getHours(), pickedTime.getMinutes(), 0, 0);
              onChange(next);
            },
            onDismiss: () => onChange(next), // keep the new date even if the time is cancelled
          });
        },
      });
    } else {
      setDraft(value);
      setShowIOS(true);
    }
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${formatEventDate(value)}`}
        onPress={openPicker}
        style={styles.input}
      >
        <Text style={styles.value} numberOfLines={1}>
          {formatEventDate(value)}
        </Text>
        <Ionicons name="calendar-outline" size={18} color="#64748B" />
      </Pressable>

      {Platform.OS === 'ios' && (
        <Modal
          visible={showIOS}
          transparent
          animationType="slide"
          onRequestClose={() => setShowIOS(false)}
        >
          <Pressable style={styles.backdrop} onPress={() => setShowIOS(false)} />
          <View style={[styles.sheet, { backgroundColor: colors.sheet }]}>
            <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
              <Pressable onPress={() => setShowIOS(false)} hitSlop={10}>
                <Text style={[styles.sheetBtn, { color: colors.muted }]}>Cancel</Text>
              </Pressable>
              <Text style={[styles.sheetTitle, { color: colors.text }]}>{label}</Text>
              <Pressable
                onPress={() => {
                  onChange(draft);
                  setShowIOS(false);
                }}
                hitSlop={10}
              >
                <Text style={[styles.sheetBtn, styles.sheetDone]}>Done</Text>
              </Pressable>
            </View>
            <DateTimePicker
              value={draft}
              mode="datetime"
              display="spinner"
              minuteInterval={5}
              minimumDate={minDate}
              themeVariant={scheme}
              textColor={colors.text}
              onValueChange={(_e, d) => setDraft(d)}
              style={styles.spinner}
            />
          </View>
        </Modal>
      )}
    </View>
  );
}

// Field styles match components/dashboard/form-field.tsx
const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: '#334155' },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  value: { flex: 1, fontSize: 15, color: '#0F172A' },

  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 34,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheetTitle: { fontSize: 15, fontWeight: '600' },
  sheetBtn: { fontSize: 16 },
  sheetDone: { color: ACCENT, fontWeight: '700' },
  spinner: { alignSelf: 'center' },
});
