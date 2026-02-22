// Rule-based Medical Triage Logic

export const EMERGENCY_SYMPTOMS = {
    chest_pain: ["chest pain", "heart hurting", "heavy chest", "tightness in chest", "chest pressure", "heart attack"],
    breathing_difficulty: ["can't breathe", "hard to breathe", "shortness of breath", "breathless", "gasping", "choking"],
    unconsciousness: ["fainted", "passed out", "unconscious", "not waking up", "collapsed", "coma"],
    severe_bleeding: ["bleeding a lot", "blood everywhere", "severe cut", "won't stop bleeding", "hemorrhage", "gushing blood"],
    sudden_weakness: ["sudden weakness", "can't move arm", "face drooping", "stroke", "paralyzed"],
    sudden_confusion: ["confused", "sudden confusion", "not making sense", "delirious", "altered mental state"],
    coughing_blood: ["coughing blood", "spitting blood", "coughing up blood"],
    blue_lips_or_face: ["blue lips", "blue face", "pale face", "cyanosis", "turning blue"],
    severe_allergic_reaction: ["anaphylaxis", "throat swelling", "bee sting allergy", "peanut allergy reaction", "can't breathe allergy"],
    severe_burns: ["severe burn", "acid burn", "large burn", "skin peeling from burn", "fire burn"],
    suspected_poisoning: ["swallowed poison", "drank bleach", "overdose", "toxic ingestion", "swallowed pills"],
    seizure: ["seizure", "convulsions", "fitting", "shaking uncontrollably", "epilepsy fit"],
    compound_fracture: ["bone sticking out", "bone breaking through skin", "open fracture", "shattered bone"],
    severe_head_injury: ["hit head really hard", "skull fracture", "head trauma", "bleeding from head after fall"]
};

export const WARNING_SYMPTOMS = {
    high_fever: ["fever", "very hot", "high temperature", "chills", "sweats"],
    severe_headache: ["head hurts", "headache", "migraine", "severe head pain", "pounding head"],
    stomach_pain: ["stomach hurts", "belly pain", "abdominal pain", "cramps", "gut hurts"],
    vomiting: ["vomiting", "throwing up", "puking", "heaving"],
    persistent_diarrhea: ["diarrhea", "loose stools", "the runs", "watery poop"],
    dizziness: ["dizzy", "lightheaded", "room spinning", "vertigo", "faint"],
    rash: ["rash", "hives", "red spots", "itchy bumps", "skin breakout"],
    joint_pain: ["joint pain", "knee hurts", "shoulder pain", "arthritis flare", "achy joints"],
    back_pain: ["back pain", "lower back hurts", "sprained back", "spine hurts"],
    minor_burns: ["burned my hand", "hot water burn", "small burn", "stove burn"],
    sprain_or_strain: ["twisted ankle", "sprained wrist", "pulled muscle", "twisted knee"],
    minor_cuts: ["cut finger", "scraped knee", "paper cut", "scratch"],
    insect_bites: ["bug bite", "mosquito bite", "spider bite", "tick bite"],
    animal_bite: ["dog bite", "cat scratch", "bitten by animal", "snake bite"],
    eye_irritation: ["red eye", "itchy eye", "pink eye", "something in eye", "eye pain"],
    earache: ["ear hurts", "earache", "ear pain", "ringing in ear", "ear infection"],
    sore_throat: ["sore throat", "throat hurts", "swallowing pain", "scratchy throat"],
    persistent_cough: ["coughing a lot", "persistent cough", "hacking cough", "cough won't stop"],
    mild_allergic_reaction: ["sniffles", "runny nose from allergies", "hay fever", "sneezing"],
    urinary_pain: ["pain peeing", "burning pee", "UTI symptoms", "bladder pain"],
    extreme_fatigue: ["always tired", "chronic fatigue", "exhausted", "lethargic", "no energy"],
    unexplained_weight_loss: ["losing weight", "dropped weight quickly", "skinny all of a sudden"],
    blurry_vision: ["blurry vision", "can't see clearly", "fuzzy sight", "double vision"],
    numbness: ["tingling fingers", "numb toes", "pins and needles", "numbness"],
    toothache: ["tooth hurts", "toothache", "dental pain", "gum pain"],
    heartburn: ["acid reflux", "heartburn", "acid indigestion", "chest burning after eating"]
};

const ACTION_MAPPING = {
    // EMERGENCY
    chest_pain: "Have the person sit down, rest, and try to keep calm. Loosen any tight clothing.",
    breathing_difficulty: "Sit the person upright. If they have asthma medication, help them use it.",
    unconsciousness: "Check for breathing. If not breathing, begin CPR immediately.",
    severe_bleeding: "Apply firm, direct pressure to the wound with a clean cloth.",
    sudden_weakness: "Note the time symptoms started. This could be a stroke.",
    sudden_confusion: "Keep the person safe from injury. Do not leave them alone.",
    coughing_blood: "Sit them upright and lean slightly forward. Keep the blood for medical inspection if possible.",
    blue_lips_or_face: "Ensure their airway is clear and sit them upright.",
    severe_allergic_reaction: "If they have an epinephrine autoinjector (EpiPen), help them use it immediately.",
    severe_burns: "Cool the burn under cool running water for at least 20 minutes. Do not remove burnt clothing stuck to skin.",
    suspected_poisoning: "Do not induce vomiting unless told to do so by Poison Control.",
    seizure: "Clear the area of hard objects. Cushion their head. Do not restrain them.",
    compound_fracture: "Do not attempt to push the bone back in. Cover it with a sterile dressing.",
    severe_head_injury: "Keep the person still. Apply firm pressure to bleeding unless you suspect a skull fracture.",

    // WARNING
    high_fever: "Rest, drink plenty of fluids, and take fever-reducing medication if available.",
    severe_headache: "Rest in a quiet, dark room and stay hydrated.",
    stomach_pain: "Rest and sip clear fluids. Avoid solid foods.",
    vomiting: "Sip small amounts of water or oral rehydration solution to prevent dehydration.",
    persistent_diarrhea: "Stay hydrated by drinking plenty of fluids with electrolytes.",
    dizziness: "Sit or lie down immediately to prevent falling. Drink water.",
    rash: "Avoid scratching. Apply a cool compress. Consider an antihistamine if itchy.",
    joint_pain: "Rest the joint, apply ice for 15 minutes, and elevate it.",
    back_pain: "Rest in a comfortable position. Apply heat or cold packs.",
    minor_burns: "Cool the burn under cool running water for 10-15 minutes.",
    sprain_or_strain: "Follow RICE: Rest, Ice, Compression, Elevation.",
    minor_cuts: "Wash hands, clean the cut with water, apply pressure to stop bleeding, and bandage.",
    insect_bites: "Wash the area with soap and water. Apply a cold pack.",
    animal_bite: "Wash the wound thoroughly with soap and water for 5 minutes.",
    eye_irritation: "Flush the eye with clean, lukewarm water for 15 minutes. Do not rub.",
    earache: "Hold a warm compress against the ear. Keep the head upright.",
    sore_throat: "Gargle with warm salt water and drink warm liquids.",
    persistent_cough: "Stay hydrated and use a humidifier if possible.",
    mild_allergic_reaction: "Take an over-the-counter antihistamine.",
    urinary_pain: "Drink plenty of water to help flush the urinary system.",
    extreme_fatigue: "Get plenty of rest and ensure adequate hydration and nutrition.",
    unexplained_weight_loss: "Keep a log of weight and symptoms to show a doctor.",
    blurry_vision: "Rest your eyes. If sudden, seek immediate medical attention.",
    numbness: "Avoid putting weight on the area. If sudden or on one side, seek emergency care.",
    toothache: "Rinse mouth with warm water. Apply a cold compress.",
    heartburn: "Avoid lying down after eating. Take an antacid if available."
};

export const extractSymptoms = (text) => {
    const lowercaseText = text.toLowerCase();
    const detected = [];

    // Check for critical symptoms
    for (const [key, keywords] of Object.entries(EMERGENCY_SYMPTOMS)) {
        if (keywords.some(kw => lowercaseText.includes(kw))) {
            detected.push({ type: 'CRITICAL', id: key, label: key.replace('_', ' ').toUpperCase() });
        }
    }

    // Check for warning symptoms
    for (const [key, keywords] of Object.entries(WARNING_SYMPTOMS)) {
        if (keywords.some(kw => lowercaseText.includes(kw))) {
            if (!detected.find(d => d.id === key)) {
                detected.push({ type: 'WARNING', id: key, label: key.replace('_', ' ').toUpperCase() });
            }
        }
    }

    return detected;
};

export const evaluateUrgency = (symptoms) => {
    if (symptoms.length === 0) return { level: 'UNKNOWN', actions: ['Please describe your symptoms more clearly or contact a doctor if unsure.'] };

    const hasCritical = symptoms.some(s => s.type === 'CRITICAL');

    // Extract unique specific actions for the detected symptoms
    let specificActions = symptoms.map(s => ACTION_MAPPING[s.id]).filter(Boolean);
    specificActions = [...new Set(specificActions)];

    if (hasCritical) {
        const actions = [
            "CALL 108 OR 102 IMMEDIATELY",
            ...specificActions,
            "Do not move the patient unnecessarily.",
            "Keep the person calm and wait for help."
        ];

        // Cap at 6 actions to avoid overloading the UI
        return {
            level: 'EMERGENCY',
            actions: actions.slice(0, 6)
        };
    }

    const actions = [
        ...specificActions,
        "Monitor symptoms closely.",
        "If symptoms worsen, seek emergency care immediately."
    ];

    return {
        level: 'WARNING',
        actions: actions.slice(0, 6)
    };
};
