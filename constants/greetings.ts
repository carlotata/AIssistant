const CHAT_PROMPTS = [
    "What are you studying?",
    "Ask about a topic, or attach a file",
    "What shall we learn about today?",
    "Where shall we pick up?",
];

const PROGRESS_MESSAGES = {
    high: [
        "Four or more lessons this week",
        "Momentum is building",
    ],
    low: [
        "Every lesson adds up",
        "One topic at a time",
    ],
    none: [
        "Your first lesson starts the record",
        "A blank page is a fine place to begin",
    ],
};

export function getGreeting(_userName?: string, type: 'dashboard' | 'chat' = 'dashboard') {
    if (type === 'dashboard') {
        // Title names the context (today's date) instead of greeting the user.
        return new Date().toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
        });
    }

    return CHAT_PROMPTS[Math.floor(Math.random() * CHAT_PROMPTS.length)];
}

export function getProgressMessage(count: number) {
    if (count === 0) {
        return PROGRESS_MESSAGES.none[Math.floor(Math.random() * PROGRESS_MESSAGES.none.length)];
    }
    if (count > 3) {
        return PROGRESS_MESSAGES.high[Math.floor(Math.random() * PROGRESS_MESSAGES.high.length)];
    }
    return PROGRESS_MESSAGES.low[Math.floor(Math.random() * PROGRESS_MESSAGES.low.length)];
}
