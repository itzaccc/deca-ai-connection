
// =========================================
// DECA AI - HEARTSYNC
// Website functionality and AI integration
// =========================================

const API_URL =
    "https://deca-connection.actolentinoac1.workers.dev/";

const TURNSTILE_SITE_KEY =
    "PASTE_YOUR_SITE_KEY_HERE";

const ALLOWED_ORIGIN =
    "https://itzaccc.github.io";

// Website elements

const form = document.getElementById("heartsync-form");
const questionnaire = document.getElementById("questionnaire");
const loadingScreen = document.getElementById("loading-screen");
const resultScreen = document.getElementById("result-screen");
const resultContent = document.getElementById("result-content");
const submitButton = document.getElementById("submit-btn");
const restartButton = document.getElementById("restart-btn");

let turnstileToken = "";
let widgetId = null;
let isSubmitting = false;

const isHosted =
    window.location.origin === ALLOWED_ORIGIN;

// =========================================
// TURNSTILE HUMAN VERIFICATION
// =========================================

function initializeTurnstile() {

    if (!isHosted) {
        submitButton.disabled = false;

        document.getElementById(
            "turnstile-container"
        ).textContent =
            "Local preview mode - browser results only.";

        return;
    }

    if (TURNSTILE_SITE_KEY === "PASTE_YOUR_SITE_KEY_HERE") {
        document.getElementById(
            "turnstile-container"
        ).textContent =
            "0x4AAAAAAG-V7rlUUkuNgZZG6wbOY9PURfU";

        return;
    }

    const script = document.createElement("script");

    script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

    script.async = true;

    script.onload = function () {

        window.turnstile.ready(function () {

            widgetId = window.turnstile.render(
                "#turnstile-container",
                {
                    sitekey: TURNSTILE_SITE_KEY,
                    theme: "dark",
                    action: "heartsync",

                    callback: function (token) {
                        turnstileToken = token;
                        submitButton.disabled = isSubmitting;
                    },

                    "expired-callback": function () {
                        turnstileToken = "";
                        submitButton.disabled = true;
                    },

                    "error-callback": function () {
                        turnstileToken = "";
                        submitButton.disabled = true;
                    }
                }
            );
        });
    };

    script.onerror = function () {
        document.getElementById(
            "turnstile-container"
        ).textContent =
            "Verification could not load. Please refresh.";
    };

    document.head.appendChild(script);
}

// =========================================
// GET QUESTIONNAIRE PREFERENCES
// =========================================

function getPreferences() {

    return {
        color: document.getElementById("color").value,

        availability:
            document.getElementById("availability").value,

        loveLanguage:
            document.getElementById("loveLanguage").value,

        place:
            document.getElementById("place").value,

        food:
            document.getElementById("food").value,

        zodiac:
            document.getElementById("zodiac").value
    };
}

// =========================================
// FREE BROWSER FALLBACK ENGINE
// =========================================

function generateLocalProfile(data) {

    const personalities = [
        "Warm, thoughtful and emotionally mature.",
        "Playful, affectionate and naturally caring.",
        "Patient, dependable and quietly romantic.",
        "Adventurous, supportive and understanding.",
        "Gentle, confident and emotionally available."
    ];

    const attitudes = [
        "Someone who listens before judging and respects your boundaries.",
        "Someone who supports your dreams without controlling your decisions.",
        "Someone who remains respectful during disagreements.",
        "Someone who values honesty, consistency and mutual understanding."
    ];

    const romanticStyles = [
        "Makes ordinary moments feel special through thoughtful gestures.",
        "Enjoys meaningful conversations and spontaneous surprises.",
        "Remembers the little things that make you smile.",
        "Expresses affection through consistent actions and sincere words."
    ];

    function pick(items) {
        return items[
            Math.floor(Math.random() * items.length)
        ];
    }

    const loveLanguages = {

        "Words of affirmation":
            "Someone who expresses appreciation through sincere compliments and reassuring words.",

        "Quality time":
            "Someone who makes time for meaningful conversations and shared experiences.",

        "Receiving gifts":
            "Someone who enjoys thoughtful surprises rather than expensive presents.",

        "Acts of service":
            "Someone who shows affection by helping you and making everyday life easier.",

        "Physical touch":
            "Someone who enjoys mutually comfortable affection, hugs and holding hands."
    };

    const dates = {

        "Beach":
            "Watching the sunset together by the beach.",

        "Mountains":
            "A peaceful mountain getaway with beautiful views.",

        "Cafe":
            "A cozy coffee date with meaningful conversations.",

        "City":
            "Exploring the city and discovering new places together.",

        "Park":
            "A relaxing picnic surrounded by nature.",

        "Home":
            "A cozy movie night with your favorite snacks."
    };

    const food = data.food === "Other"
        ? "your favorite food"
        : data.food;

    const date = dates[data.place] ||
        "Spending a relaxing afternoon somewhere you both enjoy.";

    const availability =
        data.availability === "Flexible"
            ? "a time that works for both of you"
            : data.availability.toLowerCase();

    return {

        idealPartner:
            "Imagine someone who appreciates your individuality, respects your feelings and chooses to build a meaningful connection with you.",

        personality: pick(personalities),

        attitude: pick(attitudes),

        traits:
            "Loyal, respectful, considerate, supportive, honest and dependable.",

        romanticBehavior: pick(romanticStyles),

        communicationStyle:
            "Open and honest communication, active listening and respectful conversations during disagreements.",

        loveLanguage:
            loveLanguages[data.loveLanguage] ||
            "Someone who appreciates different ways of expressing affection.",

        idealDate:
            date + " Followed by " + food +
            ", with plans arranged for " +
            availability + ".",

        greenFlags:
            "Consistency, honesty, emotional maturity, accountability and respect for personal boundaries.",

        redFlags:
            "Manipulation, controlling behavior, dishonesty, disrespect and repeated boundary violations.",

        advice:
            "Choose someone whose actions match their words. A healthy relationship should allow both people to feel respected, safe and appreciated.",

        zodiacReflection:
            data.zodiac
                ? "For a playful " + data.zodiac +
                  "-themed reflection, imagine a connection built on curiosity and mutual understanding. Zodiac signs do not determine real compatibility."
                : "The strongest connections are built through shared values, communication and mutual respect."
    };
}

// =========================================
// GEMINI AI CONNECTION
// =========================================

async function generateAIProfile(preferences) {

    const response = await fetch(API_URL, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            ...preferences,
            turnstileToken: turnstileToken
        }),

        signal: AbortSignal.timeout(25000)
    });

    if (!response.ok) {
        throw new Error("AI service unavailable");
    }

    const result = await response.json();

    if (
        result.status !== "success" ||
        !result.profile
    ) {
        throw new Error("AI result unavailable");
    }

    return result.profile;
}

// =========================================
// DISPLAY THE PARTNER REVEAL
// =========================================

function displayProfile(profile, name, source) {

    const sections = [

        ["idealPartner", "💘 Your Ideal Partner"],

        ["personality", "✨ Personality"],

        ["attitude", "🌷 Attitude"],

        ["traits", "💎 Character Traits"],

        ["romanticBehavior", "💕 Romantic Behavior"],

        ["communicationStyle", "💬 Communication Style"],

        ["loveLanguage", "❤️ Love Language Compatibility"],

        ["idealDate", "🌅 Your Ideal Date"],

        ["greenFlags", "💚 Relationship Green Flags"],

        ["redFlags", "🚩 Relationship Red Flags"],

        ["advice", "💌 Relationship Advice"],

        ["zodiacReflection", "🌙 Zodiac Reflection"]
    ];

    resultContent.replaceChildren();

    document.getElementById(
        "personal-message"
    ).textContent =
        name + ", here is your personalized HeartSync profile.";

    sections.forEach(function (section, index) {

        const key = section[0];
        const title = section[1];

        const card = document.createElement("article");

        card.className = "result-card";

        card.style.animationDelay =
            (index * 0.08) + "s";

        const heading = document.createElement("h3");

        heading.textContent = title;

        const paragraph = document.createElement("p");

        paragraph.textContent =
            typeof profile[key] === "string"
                ? profile[key]
                : "Not available.";

        card.appendChild(heading);
        card.appendChild(paragraph);

        resultContent.appendChild(card);
    });

    document.getElementById(
        "result-source"
    ).textContent = source;

    loadingScreen.hidden = true;
    resultScreen.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// =========================================
// FORM SUBMISSION
// =========================================

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (isSubmitting) {
        return;
    }

    if (isHosted && !turnstileToken) {
        return;
    }

    isSubmitting = true;
    submitButton.disabled = true;

    const name =
        document.getElementById("name").value.trim()
        || "Beautiful soul";

    const preferences = getPreferences();

    questionnaire.hidden = true;
    resultScreen.hidden = true;
    loadingScreen.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    let profile;
    let source;

    try {

        if (isHosted) {

            profile = await generateAIProfile(preferences);

            source = "Generated by Gemini AI";

        } else {

            profile = generateLocalProfile(preferences);

            source = "Browser-generated preview";
        }

    } catch {

        profile = generateLocalProfile(preferences);

        source =
            "Browser-generated result - AI temporarily unavailable.";
    }

    await new Promise(function (resolve) {
        setTimeout(resolve, 1500);
    });

    displayProfile(profile, name, source);

    isSubmitting = false;
    turnstileToken = "";
});

// =========================================
// RESTART QUESTIONNAIRE
// =========================================

restartButton.addEventListener("click", function () {

    form.reset();

    resultContent.replaceChildren();

    document.getElementById(
        "personal-message"
    ).textContent = "";

    document.getElementById(
        "result-source"
    ).textContent = "";

    resultScreen.hidden = true;
    loadingScreen.hidden = true;
    questionnaire.hidden = false;

    turnstileToken = "";

    if (isHosted) {

        submitButton.disabled = true;

        if (window.turnstile && widgetId !== null) {
            window.turnstile.reset(widgetId);
        }

    } else {

        submitButton.disabled = false;
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

// Start HeartSync

initializeTurnstile();
