import type { CreateEventInput, StudentEvent } from "@/data/events";



// Temporary storage for local testing.

const studentEvents: StudentEvent[] = [];


// Validate a submission, stores it in memory, and returns the saved event.
export async function createEvent(
    input: CreateEventInput,
    demoUserId: string,
): Promise<StudentEvent> {
    // Trim whitespace before validating and storing the fields.

    const title = input.title.trim();
    const location = input.location.trim();
    const date = input.date.trim();

    if (!title || !location) {
        throw new Error('Enter an event title and location.');
    }

    // Convert the entered date to a JS timestamp.
    const timestamp = Date.parse(`${date}T00:00:00Z`);

    if (

        // Check that the date is in YYYY-MM-DD format and is a valid calendar date.
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isFinite(timestamp) ||

        // Comparing the parsed date with the original input to detect dates that JS normalised (e.g. 2026-02-30 -> 2026-03-02)
        new Date(timestamp).toISOString().slice(0, 10) !== date
    ) {
        throw new Error('Enter a valid date in YYYY-MM-DD format.');
    }

    const event: StudentEvent = {
        ...input,
        title,
        location,
        date,
        id: `student-${studentEvents.length + 1}`,
        createdBy: demoUserId,
    };

    studentEvents.push(event);

    return event;
}

// Return all events submitted by the given user.
export async function listStudentEvents(): Promise<StudentEvent[]> {
    return [...studentEvents];
}