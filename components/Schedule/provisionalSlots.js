/**
 * Shown only while the backend has no published events, so the page is never empty.
 * Days, times and venues come from public/events/events_data.json, an earlier list, and are not
 * confirmed for 2027. As soon as `/events` returns events, none of this is used.
 *
 * `name` is the event's name in that file: the event page looks events up by it.
 */
export const PROVISIONAL_SLOTS = [
    {
        day: 1,
        start: '09:00',
        title: 'Animecon',
        category: 'Anime related events',
        venue: 'SAC',
    },
    {
        day: 1,
        start: '09:00',
        end: '10:30',
        title: 'Imagination Station',
        category: 'Speaking arts competition',
        venue: 'CLH / Block 9',
    },
    {
        day: 1,
        start: '10:00',
        end: '13:00',
        title: 'Maidan-e-Jung',
        category: 'Street play',
        venue: 'Volleyball Court',
    },
    {
        day: 1,
        start: '10:00',
        end: '17:00',
        title: 'Parakh',
        category: 'Quiz competition',
        venue: 'CLH',
    },
    {
        day: 1,
        start: '10:30',
        end: '17:00',
        title: 'Heelturn',
        name: 'Heelturn(solo-duet and group)',
        category: 'Solo, duet and group dance',
        venue: 'Gymkhana / Basketball Court',
    },
    {
        day: 1,
        start: '10:30',
        end: '17:00',
        title: 'Syngphony',
        category: 'Solo singing',
        venue: 'Gymkhana',
    },
    {
        day: 1,
        start: '14:00',
        end: '18:00',
        title: 'Mr & Ms Anwesha',
        name: 'Mr-Ms Anwesha',
        category: 'Title event',
        venue: 'Block 9',
    },
    { day: 1, title: 'Darpan', category: 'Wall painting' },
    { day: 1, title: 'Mixology', category: 'Mocktail making' },

    {
        day: 2,
        start: '09:00',
        end: '11:00',
        title: 'Imagination Station',
        category: 'Speaking arts competition',
        venue: 'CLH / Block 9',
    },
    {
        day: 2,
        start: '09:00',
        end: '16:00',
        title: 'Satanz Tantrum',
        category: 'Band competition',
    },
    {
        day: 2,
        start: '09:00',
        title: 'Ekal',
        category: 'Mono act',
        venue: 'Senate',
    },
    {
        day: 2,
        start: '09:00',
        title: 'Step Up',
        category: 'Street battle',
        venue: 'Basketball Court',
    },
    {
        day: 2,
        start: '10:00',
        end: '12:00',
        title: 'Bespoke',
        category: 'Poetry competition',
        venue: 'CLH / Block 9',
    },
    {
        day: 2,
        start: '10:00',
        end: '17:00',
        title: 'Parakh',
        category: 'Quiz competition',
        venue: 'CLH',
    },
    {
        day: 2,
        start: '12:00',
        title: 'Animecon',
        category: 'Anime related events',
        venue: 'SAC',
    },
    {
        day: 2,
        start: '14:00',
        end: '17:00',
        title: 'Comedy Crunch',
        category: 'Standup comedy',
        venue: 'CLH',
    },
    {
        day: 2,
        start: '14:00',
        end: '17:00',
        title: 'Escape Room',
        category: 'Puzzle game',
        venue: 'NSS Room',
    },
    {
        day: 2,
        start: '17:00',
        end: '20:00',
        title: 'Verve',
        category: 'Fashion show',
        venue: 'Main Stage',
    },

    { day: 3, start: '09:00', title: 'Silent Expo', category: 'Mime' },
    {
        day: 3,
        start: '10:00',
        end: '17:00',
        title: 'Parakh',
        category: 'Quiz competition',
        venue: 'CLH',
    },
    {
        day: 3,
        start: '12:00',
        end: '16:00',
        title: 'Kalapravah',
        category: 'Talent competition',
        venue: 'CLH',
    },
]

export const PROVISIONAL_ONLINE = [
    { title: 'Chronoshift', club: 'E-Cell' },
    { title: 'IncorporARTion', club: 'Vincestroke' },
    { title: 'ProtoUI', club: 'Moodboard' },
    { title: 'Reelverse', club: 'Syahi and Pixel' },
]

export const PROVISIONAL_UNSLOTTED = [
    { title: 'arTEEst', category: 'T-shirt painting' },
    { title: 'Cook Off', category: 'Cooking competition' },
]
