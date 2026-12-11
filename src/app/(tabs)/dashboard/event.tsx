import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { FormField } from '@/components/dashboard/form-field';
import { EventDateTimeField } from '@/components/EventDateTimeField';
import { useSocietyData } from '@/context/society-data-context';
import type { CampusEvent } from '@/data/events';
import { useMySociety } from '@/hooks/use-my-society';
import { nextFullHour } from '@/utils/formatEventDate';

const CATEGORIES: CampusEvent['category'][] = ['Social', 'Workshop', 'Showcase'];
const EVENT_CAMPUSES: CampusEvent['campus'][] = ['Farnham', 'Epsom', 'Canterbury'];

// true when the society's campus is one of the three event campuses
function isEventCampus(value: string): value is CampusEvent['campus'] {
    return (EVENT_CAMPUSES as string[]).includes(value);
}


// New event when there is no eventId in the URL, edit otherwise
export default function EventFormScreen() {
    const { eventId } = useLocalSearchParams<{ eventId?: string }>();
    const router = useRouter();
    const { society } = useMySociety();
    const { getEvent, createEvent, updateEvent, deleteEvent } = useSocietyData();

    const existing = getEvent(eventId);

    const [title, setTitle] = useState(existing?.title ?? '');
    const [venue, setVenue] = useState(existing?.venue ?? '');
    const [startsAt, setStartsAt] = useState<Date>(() => {
        const saved = existing ? new Date(existing.startsAt) : null;
        return saved && !Number.isNaN(saved.getTime()) ? saved : nextFullHour();
    });
    const [price, setPrice] = useState(existing ? String(existing.price) : '0');
    const [category, setCategory] = useState<CampusEvent['category']>(
        existing?.category ?? 'Social'
    );
    const [description, setDescription] = useState(existing?.description ?? '');
    const [error, setError] = useState<string | null>(null);

    if (!society) return null;

    if (eventId && !existing) {
        return <Text style={styles.message}>Event not found.</Text>;
    }

    // Presidents can only edit their own society's events
    if (existing && existing.societyId !== society.id) {
        return <Text style={styles.message}>You can only edit your own society&apos;s events.
        </Text>;
    }

    const handleSave = () => {
        console.log('save pressed', { title, venue, startsAt, price });

        const priceNum = Number(price);
        if (!title.trim() || !venue.trim()) {
            setError('Title and venue are required.');
            return;
        }
        if (price.trim() === '' || Number.isNaN(priceNum) || priceNum < 0) {
            setError('Price must be a number, 0 or more.');
            return;
        }

        const fields = {
            title: title.trim(),
            venue: venue.trim(),
            startsAt: startsAt.toISOString(),
            price: priceNum,
            category,
            description: description.trim(),
        };

        if (existing) {
            updateEvent(existing.id, fields);
        } else {
            createEvent({
                ...fields,
                societyId: society.id,
                campus: isEventCampus(society.campus) ? society.campus : 'Farnham',
            });
        }
        router.back();
    };

    const handleDelete = () => {
        if (!existing) return;

        const remove = () => {
            router.back();
            deleteEvent(existing.id);
        };

        // Use the brower's confirm for web
        if (Platform.OS === 'web') { 
            if (window.confirm(`Delete "${existing.title}"?`)) remove();
            return;
        }

        Alert.alert('Delete event?', `"${existing.title}" will be removed for everyone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: remove },
            ]);
    };

    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <Stack.Screen options={{ title: existing ? 'Edit event' : 'New event' }} />

            <ScrollView
                contentInsetAdjustmentBehavior="automatic"
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled">
                <FormField label="Title" value={title} onChangeText={setTitle} />
                <FormField
                    label="Venue"
                    value={venue}
                    onChangeText={setVenue}
                    placeholder="e.g. Glasshouse"
                    hint={existing && venue !== existing.venue ? `Was: ${existing.venue}` : undefined}
                />

                <View style={styles.row}>
                    <View style={styles.dateCol}>
                        <EventDateTimeField
                            label="Date and time"
                            value={startsAt}
                            onChange={setStartsAt}
                        />
                    </View>
                    <View style={styles.flex}>
                        <FormField
                            label="Price (£)"
                            value={price}
                            onChangeText={setPrice}
                            keyboardType="decimal-pad"
                        />
                    </View>
                </View>

                <View style={styles.field}>
                    <Text style={styles.label}>Category</Text>
                    <View style={styles.chipRow}>
                        {CATEGORIES.map((c) => {
                            const active = c === category;
                            return (
                                <Pressable
                                    key={c}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: active }}
                                    onPress={() => setCategory(c)}
                                    style={[styles.chip, active && styles.chipActive]}
                                >
                                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                        {c}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                <FormField
                    label="Description"
                    value={description}
                    onChangeText={setDescription}
                    multiline
                />

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <Pressable accessibilityRole="button" style={styles.saveBtn} onPress={handleSave}>
                    <Text style={styles.saveText}>{existing ? 'Save changes' : 'Create Event'}
                    </Text>
                </Pressable>

                {existing ? (
                    <Pressable accessibilityRole="button" style={styles.deleteBtn}
                    onPress={handleDelete}>
                        <Text style={styles.deleteText}>Delete event</Text>
                    </Pressable>
                    ) : null}
            </ScrollView>
        </KeyboardAvoidingView>
    );



}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    content: { padding: 18, paddingBottom: 120, gap: 14 },
    message: { padding: 18, fontSize: 14, color: '#334155' },
    row: { flexDirection: 'row', gap: 10 },
    dateCol: { flex: 2 }, // wider than price so the full date fits
    field: { gap: 6 },
    label: { fontSize: 13, fontWeight: '600', color: '#334155' },
    chipRow: { flexDirection: 'row', gap: 8 },
    chip: {
        height: 38,
        paddingHorizontal: 14,
        justifyContent: 'center',
        borderRadius: 999,
        borderWidth: 1,
        borderColor: '#CBD5E1',
        backgroundColor: '#FFFFFF',
    },
    chipActive: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
    chipText: { fontSize: 13, fontWeight: '600', color: '#475569' },
    chipTextActive: { color: '#FFFFFF' },
    error: { fontSize: 13, color: '#DC2626' },
    saveBtn: {
        marginTop: 4,
        height: 48,
        borderRadius: 10,
        backgroundColor: '#0D9488',
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },

    deleteBtn: {
        height: 48,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#FCA5A5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteText: { fontSize: 15, fontWeight: '700', color: '#DC2626' },
});

