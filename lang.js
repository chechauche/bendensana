// Turkish copy for Utku's digital love letter to Helin.

const translations = {
    en: {
        title: "Helin'e Küçük Bir Sürpriz",
        description: "Utku'dan Helin'e küçük bir dijital aşk mektubu.",
        login: "Sign in with Google",
        logout: "Logout",
        settings: "Website Settings",
        music: "Music Settings",
        backgroundMusic: "Background Music:",
        countdown: "Countdown Settings",
        countdownTime: "Countdown Time:",
        matrix: "Matrix Rain Effect Settings",
        matrixText: "Matrix main text:",
        matrixColor1: "Matrix color 1:",
        matrixColor2: "Matrix color 2:",
        sequence: "Main Text Settings",
        sequenceText: "Main text content:",
        sequenceColor: "Main text color:",
        gift: "Animated Image Settings",
        giftImage: "Animated Image (optional):",
        enableBook: "Show book:",
        book: "Book Page Settings",
        enableHeart: "Show heart effect:",
        note: "⏳ Bu küçük dijital aşk mektubunun tadını çıkar.",
        follow: "Bu küçük dijital aşk mektubu Utku tarafından Helin için hazırlandı.",
        apply: "Apply Settings",
        copyright: "Utku'dan Helin'e",
        fullscreen: "Fullscreen",
        on: "On",
        off: "Off",
        sec3: "3 seconds",
        sec5: "5 seconds",
        sec10: "10 seconds",
        noGif: "None",
        colorTheme: "Choose color:",
        settingsHint: "Bu site Utku'dan Helin'e hazırlandı",
        pinkTheme: "Sweet Pink",
       blueTheme: "Cool Blue",
        purpleTheme: "Dreamy Purple",
        customTheme: "Custom Color",
        noteSequence: "Note: Please separate words with | and don't make a line too long",
        noteExpire: "⏳ <b>Not:</b> Bu küçük sürpriz Helin için hazırlandı.",
        followNote: "Bu küçük dijital aşk mektubu Utku tarafından Helin için hazırlandı.",
        notVietnamWarning: "Helin'e sevgiyle, sakince ve içten.",
        pageTitleCover: "Page {num} (Cover)",
        pageTitle: "Page {num}",
        imageLabel: "Image:",
        coverPlaceholder: "Book Cover",
        pagePlaceholder: "Page {num}",
        noImageAlt: "No image yet - {placeholder}",
        contentLabel: "Content:",
        contentPlaceholder: "Enter content for page {num}",
        addNewPage: "➕ Add New Page",
        emptyPage: "Empty page",
        endOfBook: "End of book"
    }
};

function setLanguage(lang) {
    // The visible experience is Turkish.
    lang = 'tr';
    document.documentElement.lang = lang;
    
    // Set title and meta
    document.title = translations.en.title;
    document.querySelector('meta[name="description"]').setAttribute('content', translations.en.description);

    // Update all elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations.en[key]) {
            if (
                translations.en[key].includes('<b>') ||
                translations.en[key].includes('<a')
            ) {
                el.innerHTML = translations.en[key];
            } else {
                el.innerText = translations.en[key];
            }
        }
    });

    // Update placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations.en[key]) {
            el.setAttribute('placeholder', translations.en[key]);
        }
    });
}

// Simplified - no language switching needed
function switchLanguage() {
    // Do nothing - always English
    return;
}

// Initialize language on page load
document.addEventListener('DOMContentLoaded', () => {
    setLanguage('en');
    // Remove language switch button if it exists
    const langBtn = document.getElementById('langSwitchBtn');
    if (langBtn) langBtn.remove();
});

function t(key, vars = {}) {
    // Always use English
    let str = (translations.en && translations.en[key]) || key;
    Object.keys(vars).forEach(k => {
        str = str.replace(`{${k}}`, vars[k]);
    });
    return str;
}
