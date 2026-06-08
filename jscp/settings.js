const settingsButton = document.getElementById('settingsButton');
const settingsModal = document.getElementById('settingsModal');
const closeModal = document.querySelector('.close');
let pages = [];
const applySettingsButton = document.getElementById('applySettings');
const LOVE_LETTER_TEXTS = [
    'Sevgilim, biriciğim, güzelim, hayatıma girdiğin ilk günden beri hayat enerjimi arttırdın, beni güldürdün, tekrardan kalbimin attığını hissettirdin.',
    'Seninle tanıştığımız gün arkadaşlarıma söylediğim ilk şey “2.5 yıl sonra tekrardan heyecanlandım, kalbimin attığını hissettim” oldu ve hâlâ sesini her duyduğumda, yüzünü her gördüğümde heyecanlanıyorum, kalbim pır pır ediyor.',
    'Her geçen gün seninle büyüyorum, seninle gelişiyorum, seninle sevmenin ve sevilmenin ne olduğunu anlıyorum, her geçen gün sana daha da aşık oluyorum.',
    'Umarım seni ne kadar sevdiğimi, ne kadar önemsediğimi, ne kadar aşık olduğumu sana belli edebiliyorumdur. Ben seninle bir ömür geçirmeyi hayal ediyorum, ben seninle büyümeyi hayal ediyorum.',
    'Seninle yapacağımız daha çok şey var, yaşayacağımız daha nice güzel anılar var, başaracağımız daha çok şey var ve ben hayatımın sonuna kadar seninle bu yolda yürümek istiyorum.',
    'Umarım seni mutlu edebiliyorumdur, umarım omuzlarındaki yükü biraz azaltabiliyorumdur, umarım yorgunluğunu alabiliyorumdur, umarım sana güzel şeyler hissettirebiliyorumdur. Seni çok seviyorum sevgilim.'
];

const BOOK_COVER = {
    front: './image/love-letter/front-cover.jpg',
    back: './image/love-letter/back-cover.jpg'
};

const BACKGROUND_MUSIC = './music/our-song.mp3';
const FINAL_TAGLINE = 'Utku ♡ Helin';

const LOVE_BOOK_PAGES = [
    { type: 'image', image: BOOK_COVER.front, alt: 'Ön kapak görseli' },
    ...LOVE_LETTER_TEXTS.map(text => ({ type: 'text', text })),
    { type: 'image', image: BOOK_COVER.back, alt: 'Arka kapak görseli' }
];

const PAGE_TOP_NOTES = [
    'Sen hayatıma geldiğinden beri her şey biraz daha sıcak, biraz daha anlamlı.',
    'Bazı insanlar sadece tanışılmaz; insanın içinde unutulmuş bir heyecanı yeniden uyandırır.',
    'Seninle geçen her gün, sevmeyi biraz daha güzel öğreniyorum.',
    'Ben seni sadece bugün değil, geleceğimin içinde de seviyorum.',
    'Yan yana yürüdüğümüz her yol, bana eve dönüyormuşum gibi hissettiriyor.',
    'Bütün yorgunlukların arasında sana iyi gelen biri olabilmek istiyorum.'
];

function createLoveLetterSettings() {
    return {
        music: BACKGROUND_MUSIC,
        cover: { ...BOOK_COVER },
        finalTagline: FINAL_TAGLINE,
        countdown: 3,
        matrixText: 'UTKUHELIN',
        matrixColor1: '#f4c7cf',
        matrixColor2: '#b53349',
        sequence: 'Hazır mısın?|Bu küçük site|sadece senin için|Utku’dan|Helin’e|♡',
        sequenceColor: '#f4c7cf',
        gift: '',
        pages: LOVE_BOOK_PAGES.map(page => ({ ...page })),
        topNotes: [...PAGE_TOP_NOTES],
        enableBook: true,
        enableHeart: true,
        isSave: false,
        colorTheme: 'custom',
    };
}

let settings = createLoveLetterSettings();

// Biáº¿n global Ä‘á»ƒ lÆ°u tráº¡ng thÃ¡i checkbox isSave
window.lastIsSaveState = false;

const musicOptions = [
    { value: './music/givemeyourforever.mp3', label: 'Give Me Your Forever' },
    { value: './music/perfect.mp3', label: 'Perfect' },
    { value: './music/phepmau.mp3', label: 'PhÃ©p mÃ u' },
    { value: './music/lambantraianhe.mp3', label: 'LÃ m báº¡n trai anh nhÃ©' },
    { value: './music/denbenanh.mp3', label: 'Äáº¿n bÃªn anh' },
    { value: './music/anhnangcuaanh.mp3', label: 'Ãnh náº¯ng cá»§a anh' },
    { value: './music/dunglamtraitimanhdau.mp3', label: 'Äá»«ng lÃ m trÃ¡i tim anh Ä‘au' },
    { value: './music/buiphan.mp3', label: 'Bá»¥i pháº¥n' },
    { value: './music/buocnhevaotimanh.mp3', label: 'BÆ°á»›c nháº¹ vÃ o tim anh' },
    { value: './music/codoidieu.mp3', label: 'CÃ³ Ä‘Ã´i Ä‘iá»u' },
    { value: './music/coem.mp3', label: 'CÃ³ em' },
    { value: './music/emnay.mp3', label: 'Em nÃ y' },
    { value: './music/emlacogiaovungcao.mp3', label: 'Em lÃ  cÃ´ giÃ¡o vÃ¹ng cao' },
    { value: './music/emlacogiaovungcaoremix.mp3', label: 'Em lÃ  cÃ´ giÃ¡o vÃ¹ng cao (Remix)' },
    { value: './music/lathuguithay.mp3', label: 'LÃ¡ thÆ° gá»­i tháº§y' },
    { value: './music/loithayco.mp3', label: 'Lá»i tháº§y cÃ´' },
    { value: './music/nguoithay.mp3', label: 'NgÆ°á»i tháº§y' },
    { value: './music/nguoigieomamxanh.mp3', label: 'NgÆ°á»i gieo máº§m xanh' },
    { value: './music/nguoidautien.mp3', label: 'NgÆ°á»i Ä‘áº§u tiÃªn' },
    { value: './music/motdoi.mp3', label: 'Má»™t Ä‘á»i' },
    { value: './music/minhcungnhaudongbang.mp3', label: 'MÃ¬nh cÃ¹ng nhau Ä‘Ã³ng bÄƒng' },
    { value: './music/neunhucohaitraitim.mp3', label: 'Náº¿u nhÆ° cÃ³ hai trÃ¡i tim' },
    { value: './music/ngayxuaay.mp3', label: 'NgÃ y xÆ°a áº¥y' },
    { value: './music/NhÆ° 1 vÃ¬ tinh tÃº.mp3', label: 'NhÆ° 1 vÃ¬ tinh tÃº' },
    { value: './music/tinhyeudieuky.mp3', label: 'TÃ¬nh yÃªu diá»‡u ká»³' },
    { value: './music/trentinhbanduoitinhyeu.mp3', label: 'TrÃªn tÃ¬nh báº¡n dÆ°á»›i tÃ¬nh yÃªu' },
    { value: './music/tungngayyeuem.mp3', label: 'Tá»«ng ngÃ y yÃªu em' },
    { value: './music/yeuemratnhieu.mp3', label: 'YÃªu em ráº¥t nhiá»u' },
    { value: './music/suynghitronganh.mp3', label: 'Suy nghÄ© trong anh' }
];
const gifOptions = [
    { value: '', label: 'None' },
    { value: './gif/happy.gif', label: 'Gif1' },
    { value: './gif/Cat Love GIF by KIKI.gif', label: 'Gif2' },
    { value: './gif/happy2.gif', label: 'Gif4' },
    { value: './gif/happy3.gif', label: 'Gif5' },
];
const musicPreviewButton = document.getElementById('musicPreviewButton');
const musicPreviewStatus = document.getElementById('musicPreviewStatus');
const musicPreviewAudio = new Audio();
musicPreviewAudio.preload = 'auto';
let currentPreviewTrack = '';

function getSelectedMusicLabel() {
    const musicSelect = document.getElementById('backgroundMusic');
    if (!musicSelect) return '';
    const selectedOption = musicSelect.options[musicSelect.selectedIndex];
    return selectedOption ? selectedOption.textContent : '';
}

function getIdlePreviewMessage() {
    const label = getSelectedMusicLabel();
    return label ? `ÄÃ£ chá»n: ${label}` : 'Chá»n bÃ i nháº¡c rá»“i nháº¥n "Nghe thá»­"';
}

function setMusicPreviewState({ message, isPlaying }) {
    if (musicPreviewButton) {
        musicPreviewButton.textContent = isPlaying ? 'â¸ Dá»«ng nghe thá»­' : 'â–¶ Nghe thá»­';
        if (isPlaying) {
            musicPreviewButton.classList.add('playing');
        } else {
            musicPreviewButton.classList.remove('playing');
        }
    }
    if (musicPreviewStatus && message) {
        musicPreviewStatus.textContent = message;
    }
}

function stopMusicPreview(customMessage) {
    musicPreviewAudio.pause();
    musicPreviewAudio.currentTime = 0;
    currentPreviewTrack = '';
    setMusicPreviewState({
        message: customMessage || getIdlePreviewMessage(),
        isPlaying: false
    });
}

function handleMusicPreview() {
    const musicSelect = document.getElementById('backgroundMusic');
    if (!musicSelect || !musicSelect.value) {
        setMusicPreviewState({
            message: 'Vui lÃ²ng chá»n má»™t bÃ i nháº¡c trÆ°á»›c khi nghe thá»­',
            isPlaying: false
        });
        return;
    }

    const selectedSrc = musicSelect.value;
    const selectedLabel = getSelectedMusicLabel();

    if (currentPreviewTrack === selectedSrc && !musicPreviewAudio.paused) {
        stopMusicPreview();
        return;
    }

    currentPreviewTrack = selectedSrc;
    musicPreviewAudio.pause();
    musicPreviewAudio.currentTime = 0;
    musicPreviewAudio.src = selectedSrc;

    musicPreviewAudio.play().then(() => {
        setMusicPreviewState({
            message: `Äang phÃ¡t: ${selectedLabel}`,
            isPlaying: true
        });
    }).catch(error => {
        console.error('KhÃ´ng thá»ƒ phÃ¡t nháº¡c xem thá»­:', error);
        stopMusicPreview('KhÃ´ng phÃ¡t Ä‘Æ°á»£c báº£n nghe thá»­. Vui lÃ²ng thá»­ láº¡i.');
    });
}

function attachMusicSelectChangeListener() {
    const musicSelect = document.getElementById('backgroundMusic');
    if (!musicSelect) return;
    musicSelect.onchange = () => {
        stopMusicPreview();
    };
}

if (musicPreviewButton) {
    musicPreviewButton.addEventListener('click', handleMusicPreview);
}

musicPreviewAudio.addEventListener('ended', () => stopMusicPreview());
musicPreviewAudio.addEventListener('pause', () => {
    if (musicPreviewAudio.currentTime === 0) {
        setMusicPreviewState({
            message: getIdlePreviewMessage(),
            isPlaying: false
        });
    }
});
musicPreviewAudio.addEventListener('error', () => {
    stopMusicPreview('KhÃ´ng phÃ¡t Ä‘Æ°á»£c báº£n nghe thá»­. Vui lÃ²ng thá»­ láº¡i.');
});

stopMusicPreview();

// Äá»‹nh nghÄ©a cÃ¡c máº«u mÃ u sáºµn (chá»‰ 3 máº«u + tÃ¹y chá»‰nh)
const colorThemes = {
    pink: {
        matrixColor1: '#ff69b4',
        matrixColor2: '#ff1493',
        sequenceColor: '#ff69b4',
        name: 'Há»“ng ngá»t ngÃ o'
    },
    blue: {
        matrixColor1: '#87ceeb',
        matrixColor2: '#4169e1',
        sequenceColor: '#1e90ff',
        name: 'Xanh dÆ°Æ¡ng mÃ¡t máº»'
    },
    purple: {
        matrixColor1: '#dda0dd',
        matrixColor2: '#9370db',
        sequenceColor: '#8a2be2',
        name: 'TÃ­m má»™ng mÆ¡'
    },
    custom: {
        matrixColor1: '#ffb6c1',
        matrixColor2: '#ffc0cb',
        sequenceColor: '#d39b9b',
        name: 'TÃ¹y chá»‰nh mÃ u'
    }
};

// Táº¡o hÃ m reset chung cÃ³ thá»ƒ tÃ¡i sá»­ dá»¥ng
function resetWebsiteState() {

    // Reset website state
    const book = document.getElementById('book');
    const bookContainer = document.querySelector('.book-container');
    const canvas = document.querySelector('.canvas');
    const matrixCanvas = document.getElementById('matrix-rain');
    const giftImageElement = document.getElementById('gift-image');
    const contentDisplay = document.getElementById('contentDisplay');
    const fireworkContainer = document.getElementById('fireworkContainer');
    const loveAudio = document.getElementById('loveAudio');

    S.initialized = false;
    // áº¨n sao khi reset
    if (typeof hideStars === 'function') {
        hideStars();
    }

    // Hide book and related elements
    if (book) {
        book.style.display = 'none';
        book.classList.remove('show');
    }
    if (bookContainer) {
        bookContainer.style.display = 'none';
        bookContainer.classList.remove('show');
    }
    if (contentDisplay) {
        contentDisplay.classList.remove('show');
    }
    if (giftImageElement) {
        giftImageElement.style.display = 'none';
        giftImageElement.style.animation = '';
    }
    if (fireworkContainer) {
        fireworkContainer.style.display = 'none';
        fireworkContainer.style.opacity = '0';
        fireworkContainer.innerHTML = '';
    }

    // Remove any existing heart photos
    const photos = document.querySelectorAll('.photo');
    photos.forEach(photo => photo.remove());

    // Reset canvas visibility
    if (canvas) {
        canvas.style.display = 'block';
    }
    if (matrixCanvas) {
        matrixCanvas.style.display = 'block';
    }

    // Reset book state
    if (typeof currentPage !== 'undefined') {
        currentPage = 0;
    }
    if (typeof isBookFinished !== 'undefined') {
        isBookFinished = false;
    }
    if (typeof isFlipping !== 'undefined') {
        isFlipping = false;
    }
    const allPages = document.querySelectorAll('.page');
    allPages.forEach(page => {
        page.classList.remove('flipped', 'flipping');
    });

    // Apply music settings
    if (loveAudio && window.settings) {
        loveAudio.src = window.settings.music;
        if (typeof isPlaying !== 'undefined' && isPlaying) {
            loveAudio.play().catch(error => {
            });
        }
    }

    // Reset and restart matrix rain vá»›i mÃ u má»›i
    if (window.settings && typeof matrixChars !== 'undefined') {
        matrixChars = window.settings.matrixText.split('');

        if (typeof matrixInterval !== 'undefined' && matrixInterval) {
            clearInterval(matrixInterval);
            matrixInterval = null;
            if (matrixCanvas) {
                const matrixCtx = matrixCanvas.getContext('2d');
                matrixCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
            }
        }
        if (typeof initMatrixRain === 'function') {
            initMatrixRain();
        }
    }

    // Update gift image
    if (giftImageElement && window.settings) {
        if (window.settings.gift && window.settings.gift !== '') {
            giftImageElement.src = window.settings.gift;
        } else {
            giftImageElement.src = '';
        }
    }

    // âœ… Update pages and recreate book vá»›i debug
    if (window.settings && window.settings.pages) {
        pages = window.settings.pages;
        createPages();
    }

    // Reset and restart the sequence vá»›i mÃ u má»›i
    if (typeof S !== 'undefined' && S.UI && window.settings) {
        S.UI.reset(true);
        const sequence = `|#countdown ${window.settings.countdown}|${window.settings.sequence}|#gift|`;
        S.UI.simulate(sequence);
    }

}

// Function Ä‘á»ƒ khá»Ÿi táº¡o default settings
function initializeDefaultSettings() {

    window.settings = createLoveLetterSettings();

    pages = window.settings.pages;
}


// Function Ä‘á»ƒ apply settings Ä‘Ã£ load
function applyLoadedSettings() {
    const settings = window.settings;
    // Apply music settings
    const loveAudio = document.getElementById('loveAudio');
    if (loveAudio) {
        loveAudio.src = settings.music;
    }

    // Apply gift image
    const giftImageElement = document.getElementById('gift-image');
    if (giftImageElement && settings.gift) {
        giftImageElement.src = settings.gift;
    }

    // Update matrix rain
    matrixChars = settings.matrixText.split('');

    if (matrixInterval) {
        clearInterval(matrixInterval);
        matrixInterval = null;
        const matrixCanvas = document.getElementById('matrix-rain');
        if (matrixCanvas) {
            const matrixCtx = matrixCanvas.getContext('2d');
            matrixCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
        }
    }
    initMatrixRain();

    // Recreate book pages
    createPages();

    // Reset and restart the sequence
    S.UI.reset(true);
    const sequence = `|#countdown ${settings.countdown}||${settings.sequence}|#gift|`;
    S.UI.simulate(sequence);

}

settingsButton.addEventListener('click', () => {
    settingsModal.style.display = 'block';
    populateModal();
});

closeModal.addEventListener('click', () => {
    settingsModal.style.display = 'none';
    stopMusicPreview();
});

// Sá»­a láº¡i hÃ m populateModal
function populateModal() {
    stopMusicPreview();
    const musicSelect = document.getElementById('backgroundMusic');
    musicSelect.innerHTML = musicOptions.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('');
    musicSelect.value = settings.music;
    attachMusicSelectChangeListener();
    setMusicPreviewState({
        message: getIdlePreviewMessage(),
        isPlaying: false
    });

    const countdownSelect = document.getElementById('countdownTime');
    countdownSelect.value = settings.countdown;

    const enableBookSelect = document.getElementById('enableBook');
    enableBookSelect.value = settings.enableBook.toString();

    const enableHeartSelect = document.getElementById('enableHeart');
    enableHeartSelect.value = settings.enableHeart.toString();

    const isSaveCheckbox = document.getElementById('isSave');
    if (isSaveCheckbox) {
        const savedState = window.lastIsSaveState !== undefined ? window.lastIsSaveState : settings.isSave;
        isSaveCheckbox.checked = savedState;
    }

    const giftSelect = document.getElementById('giftImage');
    giftSelect.innerHTML = gifOptions.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('');
    giftSelect.value = settings.gift;

    const matrixTextInput = document.getElementById('matrixText');
    matrixTextInput.value = settings.matrixText;

    const matrixColor1Input = document.getElementById('matrixColor1');
    matrixColor1Input.value = settings.matrixColor1;

    const matrixColor2Input = document.getElementById('matrixColor2');
    matrixColor2Input.value = settings.matrixColor2;

    const sequenceInput = document.getElementById('sequenceText');
    sequenceInput.value = settings.sequence;

    const sequenceColorInput = document.getElementById('sequenceColor');
    sequenceColorInput.value = settings.sequenceColor;

    // Sá»­ dá»¥ng colorTheme Ä‘Ã£ lÆ°u thay vÃ¬ detect
    const currentTheme = settings.colorTheme || detectCurrentColorTheme();
    
    // ThÃªm event listener cho cÃ¡c nÃºt mÃ u
    const colorButtons = document.querySelectorAll('.color-theme-btn');
    colorButtons.forEach(button => {
        button.addEventListener('click', function() {
            const theme = this.getAttribute('data-theme');
            handleColorThemeChange(theme);
        });
    });
    
    // Khá»Ÿi táº¡o vá»›i máº«u mÃ u hiá»‡n táº¡i
    handleColorThemeChange(currentTheme);

    // ThÃªm custom color listeners
    addCustomColorListeners();

    const pageConfigs = document.getElementById('pageConfigs');
    pageConfigs.innerHTML = '';

    // ThÃªm event listener cho enableBook Ä‘á»ƒ áº©n/hiá»‡n form cÃ i Ä‘áº·t trang sÃ¡ch NGAY Láº¬P Tá»¨C
    enableBookSelect.addEventListener('change', function () {
        const bookSettingsSection = document.getElementById('bookSettingsSection');
        const enableHeartSelect = document.getElementById('enableHeart');

        if (this.value === 'true') {
            bookSettingsSection.style.display = 'block';
            // Khi báº­t book, user cÃ³ thá»ƒ chá»n heart
            enableHeartSelect.disabled = false;
        } else {
            bookSettingsSection.style.display = 'none';
            // âœ… Khi táº¯t book, tá»± Ä‘á»™ng táº¯t heart vÃ  disable
            enableHeartSelect.value = 'false';
            enableHeartSelect.disabled = true;
        }

        // Cáº­p nháº­t pricing ngay láº­p tá»©c
        updatePricingFromModal();
    });

    settings.pages.forEach((page, index) => {
        const pageConfig = document.createElement('div');
        pageConfig.className = 'page-config';

        // Táº¡o tiÃªu Ä‘á»
        const title = document.createElement('h3');
if (index === 0) {
    title.textContent = t('pageTitleCover', {num: index + 1});
} else {
    title.textContent = t('pageTitle', {num: index + 1});
}
        pageConfig.appendChild(title);

        // Táº¡o nÃºt Ä‘Ã³ng (chá»‰ hiá»ƒn thá»‹ khi cÃ³ thá»ƒ xÃ³a)
        if (settings.pages.length > 1) {
            const closeBtn = document.createElement('p');
            closeBtn.className = 'page-config-close';
            closeBtn.textContent = 'Ã—';
            closeBtn.onclick = () => removePage(index);
            pageConfig.appendChild(closeBtn);
        }

        // Táº¡o label cho input file
        const fileLabel = document.createElement('label');
        fileLabel.setAttribute('for', `pageImage${index}`);
        fileLabel.textContent = t('imageLabel');
        pageConfig.appendChild(fileLabel);

        // Táº¡o input file
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.id = `pageImage${index}`;
        fileInput.accept = 'image/*';
        pageConfig.appendChild(fileInput);

        // âœ… Chá»‰ hiá»ƒn thá»‹ 1 áº£nh preview duy nháº¥t
        const imagePreview = document.createElement('img');
        imagePreview.id = `imagePreview${index}`;
        imagePreview.style.cssText = `
            max-width: 150px;
            max-height: 150px;
            object-fit: cover;
            border: 1px solid #ddd;
            border-radius: 4px;
            display: block;
            margin-bottom: 10px;
            margin-top: 10px;
        `;

        // âœ… Hiá»ƒn thá»‹ áº£nh hiá»‡n táº¡i hoáº·c placeholder
        if (page.image) {
            imagePreview.src = page.image;
            imagePreview.alt = `áº¢nh trang ${index + 1}`;
        } else {
            // Hiá»ƒn thá»‹ placeholder
            const placeholderText = index === 0 ? t('coverPlaceholder') : t('pagePlaceholder', {num: index + 1});
            imagePreview.style.cssText += `
                display: flex;
                justify-content: center;
                align-items: center;
                width: 150px;
                height: 150px;
                background-color: #f0f0f0;
                font-size: 14px;
                color: #999;
                text-align: center;
            `;
            imagePreview.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9Ijc1IiB5PSI3NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+Q2jGsGEgY8OzIOS6o25oPC90ZXh0Pjwvc3ZnPg==';
            imagePreview.alt = t('noImageAlt', {placeholder: placeholderText});
        }

        pageConfig.appendChild(imagePreview);

        // âœ… Restore selectedFile náº¿u cÃ³
        if (page.selectedFile) {
            // Táº¡o FileList giáº£ Ä‘á»ƒ gÃ¡n vÃ o input
            const dt = new DataTransfer();
            dt.items.add(page.selectedFile);
            fileInput.files = dt.files;

            // Hiá»ƒn thá»‹ áº£nh Ä‘Ã£ chá»n
            const reader = new FileReader();
            reader.onload = function (e) {
                imagePreview.src = e.target.result;
                imagePreview.alt = `áº¢nh má»›i cho trang ${index + 1}`;
            };
            reader.readAsDataURL(page.selectedFile);
        }

        // âœ… Event listener Ä‘á»ƒ thay tháº¿ áº£nh khi chá»n file má»›i
        fileInput.addEventListener('change', function (e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function (e) {
                    // Thay tháº¿ áº£nh hiá»‡n táº¡i báº±ng áº£nh má»›i
                    imagePreview.src = e.target.result;
                    imagePreview.style.cssText = `
                        max-width: 150px;
                        max-height: 150px;
                        object-fit: cover;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                        display: block;
                        margin-bottom: 10px;
                        margin-top: 10px;
                    `;
                    imagePreview.alt = `áº¢nh má»›i cho trang ${index + 1}`;
                };
                reader.readAsDataURL(file);
            } else {
                // Náº¿u khÃ´ng chá»n file, hiá»ƒn thá»‹ láº¡i áº£nh cÅ© hoáº·c placeholder
                if (page.image && !page.selectedFile) {
                    imagePreview.src = page.image;
                    imagePreview.alt = `áº¢nh hiá»‡n táº¡i trang ${index + 1}`;
                } else {
                    // Hiá»ƒn thá»‹ placeholder
                    const placeholderText = index === 0 ? t('coverPlaceholder') : t('pagePlaceholder', {num: index + 1});
                    imagePreview.style.cssText += `
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        width: 150px;
                        height: 150px;
                        background-color: #f0f0f0;
                        font-size: 14px;
                        color: #999;
                        text-align: center;
                    `;
                    imagePreview.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9Ijc1IiB5PSI3NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+Q2jGsGEgY8OzIOS6o25oPC90ZXh0Pjwvc3ZnPg==';
                    imagePreview.alt = t('noImageAlt', {placeholder: placeholderText});
                }
            }
        });

        // Chá»‰ táº¡o textarea cho cÃ¡c trang láº» tá»« trang 3 trá»Ÿ Ä‘i (index 2, 4, 6, 8...)
        if (index >= 2 && index % 2 === 0) {
          

            const contentTextarea = document.createElement('textarea');
            contentTextarea.id = `pageContent${index}`;
            contentTextarea.placeholder = t('contentPlaceholder', {num: index + 1});
            contentTextarea.rows = 4;
            contentTextarea.value = page.content || '';
            pageConfig.appendChild(contentTextarea);
        }

        pageConfigs.appendChild(pageConfig);
    });
    // LuÃ´n hiá»ƒn thá»‹ nÃºt Add New Page (khÃ´ng kiá»ƒm tra á»Ÿ Ä‘Ã¢y)
    if (settings.pages.length < 19) {
        const addPageButton = document.createElement('button');
        addPageButton.textContent = t('addNewPage');
        addPageButton.onclick = addNewPage;
        addPageButton.style.cssText = `
                    background: linear-gradient(135deg, #4caf50, #45a049);
                    color: white;
                    padding: 10px 20px;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size: 14px;
                    margin-top: 10px;
                `;
        pageConfigs.appendChild(addPageButton);
    }

    // ThÃªm sá»± kiá»‡n input Ä‘á»ƒ cáº­p nháº­t mÃ u preview
    matrixColor1Input.addEventListener('input', () => {
        const matrixColor1Preview = document.getElementById('matrixColor1Preview');
        if (matrixColor1Preview) {
            matrixColor1Preview.style.backgroundColor = matrixColor1Input.value;
        }
    });

    matrixColor2Input.addEventListener('input', () => {
        const matrixColor2Preview = document.getElementById('matrixColor2Preview');
        if (matrixColor2Preview) {
            matrixColor2Preview.style.backgroundColor = matrixColor2Input.value;
        }
    });

    sequenceColorInput.addEventListener('input', () => {
        const sequenceColorPreview = document.getElementById('sequenceColorPreview');
        if (sequenceColorPreview) {
            sequenceColorPreview.style.backgroundColor = sequenceColorInput.value;
        }
    });
    // áº¨n/hiá»‡n form cÃ i Ä‘áº·t trang sÃ¡ch dá»±a trÃªn tráº¡ng thÃ¡i enableBook
    const bookSettingsSection = document.getElementById('bookSettingsSection');
    if (settings.enableBook) {
        bookSettingsSection.style.display = 'block';
    } else {
        bookSettingsSection.style.display = 'none';
    }

    if (window.pricingCalculator) {
        window.pricingCalculator.updateFromSettings(settings);
    }




    const fieldsToWatch = [
        'backgroundMusic',
        'enableBook',
        'enableHeart'
    ];

    fieldsToWatch.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('change', function () {
                updatePricingFromModal();
            });
        }
    });

    // ThÃªm event listener riÃªng cho checkbox isSave
    const isSaveField = document.getElementById('isSave');
    if (isSaveField) {
        isSaveField.addEventListener('change', function () {
            // LÆ°u tráº¡ng thÃ¡i má»›i nháº¥t
            window.lastIsSaveState = this.checked;
            updatePricingFromModal();
            updateExpireDateDisplay();
        });
    }

    // Cáº­p nháº­t giÃ¡ khi populate modal
    updatePricingFromModal();
    updateExpireDateDisplay();
    // Fix space input issue
    const allInputs = document.querySelectorAll('.modal-content input[type="text"], .modal-content textarea');
    allInputs.forEach(input => {
        input.addEventListener('keydown', function (e) {
            if (e.key === ' ' || e.code === 'Space') {
                e.stopPropagation();
                return true;
            }
        });

        input.addEventListener('input', function (e) {
            e.stopPropagation();
        });
    });
}
function addNewPage() {
    if (settings.pages.length < 20) {
        // âœ… LÆ°u dá»¯ liá»‡u form trÆ°á»›c khi thÃªm trang má»›i
        saveFormDataToSettings();

        // ThÃªm trang má»›i
        settings.pages.push({ image: '', content: '' });

        // Populate modal láº¡i
        populateModal();

        // Cáº­p nháº­t pricing
        updatePricingFromModal();
    }
}

function removePage(index) {
    if (settings.pages.length > 1) {
        // âœ… LÆ°u dá»¯ liá»‡u form trÆ°á»›c khi xÃ³a trang
        saveFormDataToSettings();

        // XÃ³a trang
        settings.pages.splice(index, 1);

        // Populate modal láº¡i
        populateModal();

        // Cáº­p nháº­t pricing
        updatePricingFromModal();
    }
}


// Sá»­a láº¡i hÃ m handleColorThemeChange Ä‘á»ƒ lÆ°u theme Ä‘Æ°á»£c chá»n
function handleColorThemeChange(selectedTheme) {
    const matrixColor1Input = document.getElementById('matrixColor1');
    const matrixColor2Input = document.getElementById('matrixColor2');
    const sequenceColorInput = document.getElementById('sequenceColor');
    const customColorSection = document.getElementById('customColorSection');
    const sequenceColorSection = document.getElementById('sequenceColorSection');
    
    // LÆ°u theme Ä‘Æ°á»£c chá»n vÃ o settings
    settings.colorTheme = selectedTheme;
    
    // Cáº­p nháº­t tráº¡ng thÃ¡i active cá»§a cÃ¡c nÃºt
    const allButtons = document.querySelectorAll('.color-theme-btn');
    allButtons.forEach(btn => btn.classList.remove('active'));
    
    const activeButton = document.querySelector(`[data-theme="${selectedTheme}"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
    
    // Hiá»ƒn thá»‹/áº©n pháº§n tÃ¹y chá»‰nh mÃ u
    if (selectedTheme === 'custom') {
        customColorSection.style.display = 'flex';
        sequenceColorSection.style.display = 'block';
    } else {
        customColorSection.style.display = 'none';
        sequenceColorSection.style.display = 'none';
        
        // Chá»‰ cáº­p nháº­t mÃ u náº¿u khÃ´ng pháº£i custom
        const theme = colorThemes[selectedTheme];
        if (theme && matrixColor1Input && matrixColor2Input && sequenceColorInput) {
            matrixColor1Input.value = theme.matrixColor1;
            matrixColor2Input.value = theme.matrixColor2;
            sequenceColorInput.value = theme.sequenceColor;
            
            // Cáº­p nháº­t settings vá»›i mÃ u má»›i
            settings.matrixColor1 = theme.matrixColor1;
            settings.matrixColor2 = theme.matrixColor2;
            settings.sequenceColor = theme.sequenceColor;
            
            // Trigger change event Ä‘á»ƒ cáº­p nháº­t preview náº¿u cÃ³
            matrixColor1Input.dispatchEvent(new Event('input'));
            matrixColor2Input.dispatchEvent(new Event('input'));
            sequenceColorInput.dispatchEvent(new Event('input'));
        }
    }
}




// ThÃªm event listeners cho custom color inputs Ä‘á»ƒ tá»± Ä‘á»™ng chuyá»ƒn sang custom theme
function addCustomColorListeners() {
    const matrixColor1Input = document.getElementById('matrixColor1');
    const matrixColor2Input = document.getElementById('matrixColor2');
    const sequenceColorInput = document.getElementById('sequenceColor');
    
    if (matrixColor1Input) {
        matrixColor1Input.addEventListener('input', function() {
            // Chá»‰ cáº­p nháº­t settings khi Ä‘ang á»Ÿ cháº¿ Ä‘á»™ custom
            if (settings.colorTheme === 'custom') {
                settings.matrixColor1 = this.value;
                
                // Cáº­p nháº­t preview náº¿u cÃ³
                const matrixColor1Preview = document.getElementById('matrixColor1Preview');
                if (matrixColor1Preview) {
                    matrixColor1Preview.style.backgroundColor = this.value;
                }
            }
        });
    }
    
    if (matrixColor2Input) {
        matrixColor2Input.addEventListener('input', function() {
            if (settings.colorTheme === 'custom') {
                settings.matrixColor2 = this.value;
                
                const matrixColor2Preview = document.getElementById('matrixColor2Preview');
                if (matrixColor2Preview) {
                    matrixColor2Preview.style.backgroundColor = this.value;
                }
            }
        });
    }
    
    if (sequenceColorInput) {
        sequenceColorInput.addEventListener('input', function() {
            if (settings.colorTheme === 'custom') {
                settings.sequenceColor = this.value;
                
                const sequenceColorPreview = document.getElementById('sequenceColorPreview');
                if (sequenceColorPreview) {
                    sequenceColorPreview.style.backgroundColor = this.value;
                }
            }
        });
    }
}

// Sá»­a láº¡i hÃ m detectCurrentColorTheme Ä‘á»ƒ Æ°u tiÃªn colorTheme Ä‘Ã£ lÆ°u
function detectCurrentColorTheme() {
    // Náº¿u Ä‘Ã£ cÃ³ colorTheme Ä‘Æ°á»£c lÆ°u, sá»­ dá»¥ng nÃ³
    if (settings.colorTheme) {
        return settings.colorTheme;
    }
    
    const matrixColor1Input = document.getElementById('matrixColor1');
    const matrixColor2Input = document.getElementById('matrixColor2');
    const sequenceColorInput = document.getElementById('sequenceColor');
    
    if (matrixColor1Input && matrixColor2Input && sequenceColorInput) {
        const currentMatrix1 = matrixColor1Input.value;
        const currentMatrix2 = matrixColor2Input.value;
        const currentSequence = sequenceColorInput.value;
        
        // TÃ¬m máº«u mÃ u phÃ¹ há»£p nháº¥t (bao gá»“m cáº£ custom)
        for (const [themeKey, theme] of Object.entries(colorThemes)) {
            if (theme.matrixColor1 === currentMatrix1 && 
                theme.matrixColor2 === currentMatrix2 && 
                theme.sequenceColor === currentSequence) {
                return themeKey;
            }
        }
    }
    
    // Máº·c Ä‘á»‹nh tráº£ vá» pink náº¿u khÃ´ng tÃ¬m tháº¥y
    return 'pink';
}
function saveFormDataToSettings() {
    try {
        // LÆ°u cÃ¡c settings cÆ¡ báº£n
        const musicSelect = document.getElementById('backgroundMusic');
        if (musicSelect) settings.music = musicSelect.value;

        const countdownSelect = document.getElementById('countdownTime');
        if (countdownSelect) settings.countdown = parseInt(countdownSelect.value) || 3;

        const enableBookSelect = document.getElementById('enableBook');
        if (enableBookSelect) settings.enableBook = enableBookSelect.value === 'true';

        const enableHeartSelect = document.getElementById('enableHeart');
        if (enableHeartSelect) settings.enableHeart = enableHeartSelect.value === 'true';

        const isSaveCheckbox = document.getElementById('isSave');
        if (isSaveCheckbox) settings.isSave = isSaveCheckbox.checked;

        const giftSelect = document.getElementById('giftImage');
        if (giftSelect) settings.gift = giftSelect.value;

        const matrixTextInput = document.getElementById('matrixText');
        if (matrixTextInput) settings.matrixText = matrixTextInput.value;

        const matrixColor1Input = document.getElementById('matrixColor1');
        if (matrixColor1Input) settings.matrixColor1 = matrixColor1Input.value;

        const matrixColor2Input = document.getElementById('matrixColor2');
        if (matrixColor2Input) settings.matrixColor2 = matrixColor2Input.value;

        const sequenceInput = document.getElementById('sequenceText');
        if (sequenceInput) settings.sequence = sequenceInput.value;

        const sequenceColorInput = document.getElementById('sequenceColor');
        if (sequenceColorInput) settings.sequenceColor = sequenceColorInput.value;

        // LÆ°u máº«u mÃ u Ä‘Ã£ chá»n
        const activeButton = document.querySelector('.color-theme-btn.active');
        if (activeButton) {
            settings.colorTheme = activeButton.getAttribute('data-theme');
        }

        // LÆ°u dá»¯ liá»‡u cÃ¡c trang...
        settings.pages.forEach((page, index) => {
            const fileInput = document.getElementById(`pageImage${index}`);
            const contentInput = document.getElementById(`pageContent${index}`);

            if (fileInput && fileInput.files.length > 0) {
                const newImageURL = URL.createObjectURL(fileInput.files[0]);
                settings.pages[index].image = newImageURL;
                settings.pages[index].selectedFile = fileInput.files[0];
            }

            if (contentInput) {
                settings.pages[index].content = contentInput.value;
            }
        });

    } catch (error) {
        console.error('Error saving form data:', error);
    }
}

// HÃ m cáº­p nháº­t giÃ¡ tá»« modal
function updatePricingFromModal() {
    if (window.pricingCalculator) {
        const currentModalSettings = {
            music: document.getElementById('backgroundMusic')?.value || createLoveLetterSettings().music,
            enableBook: document.getElementById('enableBook')?.value === 'true',
            enableHeart: document.getElementById('enableHeart')?.value === 'true',
            isSave: document.getElementById('isSave')?.checked || false,
            pages: settings.pages || []
        };

        window.pricingCalculator.updateFromSettings(currentModalSettings);
    }
}

// HÃ m cáº­p nháº­t hiá»ƒn thá»‹ háº¡n sá»­ dá»¥ng
function updateExpireDateDisplay() {
    const isSaveCheckbox = document.getElementById('isSave');
    const expireDateElement = document.getElementById('expireDate');
    const expireContainer = expireDateElement?.parentElement;
    
    if (isSaveCheckbox && expireDateElement && expireContainer) {
        if (isSaveCheckbox.checked) {
            expireDateElement.textContent = t('saveForever');
            expireDateElement.style.color = '#4caf50'; // MÃ u xanh lÃ¡
            expireContainer.innerHTML = `â³ ${t('expireText')} <b id="expireDate" style="color: #4caf50;">${t('saveForever')}</b>`;
        } else {
            expireDateElement.textContent = t('thirtyDays');
            expireDateElement.style.color = ''; // MÃ u máº·c Ä‘á»‹nh
            expireContainer.innerHTML = `â³ ${t('expireText')} <b id="expireDate">${t('thirtyDays')}</b>`;
        }
    }
}
function createPages() {

    book.innerHTML = '';
    const totalLogicalPages = pages.length;
    const totalPhysicalPages = Math.ceil(totalLogicalPages / 2);

    function renderBookSide(side, pageData, logicalIndex) {
        if (!pageData) {
            side.classList.add('empty-page');
            return;
        }

        if (pageData.type === 'image' || pageData.image) {
            const img = document.createElement('img');
            img.src = pageData.image;
            img.alt = pageData.alt || `Sayfa ${logicalIndex + 1}`;
            img.onerror = function () {
                this.src = createPlaceholderImage(pageData.alt || `Sayfa ${logicalIndex + 1}`);
            };
            side.appendChild(img);
            return;
        }

        const text = pageData.text || pageData.content;
        if (pageData.type === 'text' || text) {
            side.classList.add('text-page');
            const textDiv = document.createElement('div');
            textDiv.classList.add('page-text');
            textDiv.textContent = text || '';
            side.appendChild(textDiv);
            return;
        }

        side.classList.add('empty-page');
    }

    for (let physicalPageIndex = 0; physicalPageIndex < totalPhysicalPages; physicalPageIndex++) {
        const page = document.createElement('div');
        page.classList.add('page');
        page.dataset.page = physicalPageIndex;

        const frontLogicalIndex = physicalPageIndex * 2;
        const backLogicalIndex = frontLogicalIndex + 1;


        const front = document.createElement('div');
        front.classList.add('page-front');
        renderBookSide(front, pages[frontLogicalIndex], frontLogicalIndex);

        const back = document.createElement('div');
        back.classList.add('page-back');
        renderBookSide(back, pages[backLogicalIndex], backLogicalIndex);

        page.appendChild(front);
        page.appendChild(back);
        book.appendChild(page);

        page.addEventListener('click', (e) => {
            if (!isFlipping) {
                const rect = page.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const pageWidth = rect.width;
                if (clickX < pageWidth / 2 && page.classList.contains('flipped')) {
                    prevPage();
                } else if (clickX >= pageWidth / 2 && !page.classList.contains('flipped')) {
                    nextPage();
                }
            }
        });
    }

    photoUrls = pages.filter(page => page.image).map(page => page.image);
    
    // âœ… FIX: TÃ­nh toÃ¡n z-index cho táº¥t cáº£ pages sau khi táº¡o
    if (typeof calculatePageZIndexes === 'function') {
        calculatePageZIndexes();
    }
}


// Sá»­a DOMContentLoaded: KHÃ”NG gá»i startWebsite á»Ÿ Ä‘Ã¢y ná»¯a
document.addEventListener('DOMContentLoaded', function () {
    const book = document.getElementById('book');
    const bookContainer = document.querySelector('.book-container');
    if (book) {
        book.style.display = 'none';
        book.classList.remove('show');
    }
    if (bookContainer) {
        bookContainer.style.display = 'none';
        bookContainer.classList.remove('show');
    }

    createPages();
    // âœ… Khá»Ÿi táº¡o settings trÆ°á»›c khi khá»Ÿi táº¡o pricing
    const websiteId = window.loveLetterAPI?.getWebsiteIdFromURL();
    if (websiteId) {
        const googleAuthContainer = document.getElementById('googleAuthContainer');
        if (googleAuthContainer) googleAuthContainer.style.display = 'none';
        loadWebsiteFromServer();
    } else {
        initializeDefaultSettings();
        applyLoadedSettings();
        if (window.initializePricingCalculator) {
            window.initializePricingCalculator();
        }
        if (window.pricingCalculator) {
            window.pricingCalculator.updatePricing();
        }
        window.isWebsiteReady = true;
        // KHÃ”NG gá»i startWebsite á»Ÿ Ä‘Ã¢y, sáº½ gá»i trong loadWebsiteFromServer hoáº·c sau khi applyLoadedSettings
    }
});
// Táº¡o UI loading
function createLoadingUI() {
    const loadingOverlay = document.createElement('div');
    loadingOverlay.id = 'loadingOverlay';
 
loadingOverlay.innerHTML = `
    <div class="loading-content">
        <div class="loading-spinner"></div>
        <h2>${t('loading')}</h2>
        <p>${t('waitingIsHappiness')}</p>
    </div>
`;


    // ThÃªm CSS cho loading UI
    const loadingStyles = document.createElement('style');
    loadingStyles.textContent = `
        #loadingOverlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: black;
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 99999;
            animation: fadeIn 0.3s ease-in-out;
        }
        
        .loading-content {
            text-align: center;
            color: white;
            padding: 20px;
        }
        
        .loading-spinner {
            width: 30px;
            height: 30px;
            border: 4px solid rgba(51, 10, 58, 0.3);
            border-top: 4px solid #fff;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
        }
        
      .loading-content h2 {
        font-size: 24px;
        margin-bottom: 10px;
        font-family: 'Pacifico', Arial, sans-serif;
    }
    
    .loading-content p {
        font-size: 16px;
        opacity: 0.8;
        font-family: 'Pacifico', Arial, sans-serif;
    }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
    `;

    document.head.appendChild(loadingStyles);
    document.body.appendChild(loadingOverlay);

    return loadingOverlay;
}

// XÃ³a UI loading
function removeLoadingUI() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.animation = 'fadeOut 0.3s ease-in-out';
        setTimeout(() => {
            loadingOverlay.remove();
        }, 300);
    }
}

window.isWebsiteReady = false;
// HÃ m load dá»¯ liá»‡u tá»« server
// Sá»­a lá»—i logic enableBook
async function loadWebsiteFromServer() {
    const websiteId = window.loveLetterAPI.getWebsiteIdFromURL();

    if (!websiteId) {
        initializeDefaultSettings();
        applyLoadedSettings();
        window.isWebsiteReady = true;
        if (typeof startWebsite === 'function') tryStartWebsiteWhenLandscape();;
        return;
    }


    // áº¨n settings button, settings hint vÃ  pricing UI khi load tá»« server
    const settingsButton = document.getElementById('settingsButton');
    const settingsHint = document.getElementById('settingsHint');
    const pricingContainer = document.getElementById('pricingContainer');

    if (settingsButton) {
        settingsButton.style.display = 'none';
    }

    if (settingsHint) {
        settingsHint.style.display = 'none';
    }

    if (pricingContainer) {
        pricingContainer.style.display = 'none';
    }

//     // áº¨n nÃºt chuyá»ƒn ngÃ´n ngá»¯ á»Ÿ Ä‘Ã¢y
const languageSwitchBtn = document.getElementById('langSwitchBtn');
if (languageSwitchBtn) {
    languageSwitchBtn.style.display = 'none';
}

    // Hiá»ƒn thá»‹ loading UI
    const loadingOverlay = createLoadingUI();

    try {
        // Gá»i API Ä‘á»ƒ láº¥y dá»¯ liá»‡u
        const result = await window.loveLetterAPI.getLoveLetterWebsiteByWebsiteId(websiteId);

        if (result.success && result.data) {

            // Cáº­p nháº­t settings tá»« dá»¯ liá»‡u server
            const serverSettings = result.data.settings;

            // Kiá»ƒm tra status vÃ  áº©n copyright náº¿u PAID
            const status = result.data.status;
            const copyrightElement = document.querySelector('.copyright');

            if (status === 'PAID' && copyrightElement) {
                copyrightElement.style.display = 'none';
            } else {
            }

            // âœ… Sá»­a logic enableBook vÃ  enableHeart
            window.settings = {
                music: serverSettings.music || createLoveLetterSettings().music,
                countdown: serverSettings.countdown || createLoveLetterSettings().countdown,
                matrixText: serverSettings.matrixText || createLoveLetterSettings().matrixText,
                matrixColor1: serverSettings.matrixColor1 || createLoveLetterSettings().matrixColor1,
                matrixColor2: serverSettings.matrixColor2 || createLoveLetterSettings().matrixColor2,
                sequence: serverSettings.sequence || createLoveLetterSettings().sequence,
                sequenceColor: serverSettings.sequenceColor || createLoveLetterSettings().sequenceColor,
                gift: serverSettings.gift || '',
                cover: serverSettings.cover || createLoveLetterSettings().cover,
                finalTagline: serverSettings.finalTagline || createLoveLetterSettings().finalTagline,
                // âœ… Sá»­a logic boolean - kiá»ƒm tra chÃ­nh xÃ¡c giÃ¡ trá»‹
                enableBook: serverSettings.enableBook === true,
                enableHeart: serverSettings.enableHeart === true,
                isSave: serverSettings.isSave === true || false, // Backward compatibility
                pages: serverSettings.pages || createLoveLetterSettings().pages
            };

            // Cáº­p nháº­t pages global variable
            pages = window.settings.pages;


            // Äá»£i má»™t chÃºt Ä‘á»ƒ user tháº¥y loading (UX tá»‘t hÆ¡n)
            await new Promise(resolve => setTimeout(resolve, 1000));

            // XÃ³a loading UI
            removeLoadingUI();

            resetWebsiteState();
            window.isWebsiteReady = true;
            if (typeof startWebsite === 'function') tryStartWebsiteWhenLandscape();;


        } else {
            throw new Error(result.error || 'KhÃ´ng thá»ƒ táº£i dá»¯ liá»‡u tá»« server');
        }

    } catch (error) {

        initializeDefaultSettings();
        applyLoadedSettings();
        window.isWebsiteReady = true;
        if (typeof startWebsite === 'function') tryStartWebsiteWhenLandscape();;
    }
}

// Cáº­p nháº­t event listener cho apply settings Ä‘á»ƒ sá»­ dá»¥ng hÃ m reset chung
applySettingsButton.addEventListener('click', () => {
    // Kiá»ƒm tra enableBook trÆ°á»›c
    const enableBookSelect = document.getElementById('enableBook');
    const isBookEnabled = enableBookSelect ? enableBookSelect.value === 'true' : false;
    
    // Kiá»ƒm tra náº¿u sÃ¡ch Ä‘Æ°á»£c báº­t nhÆ°ng khÃ´ng cÃ³ trang hoáº·c táº¥t cáº£ trang Ä‘á»u trá»‘ng
    if (isBookEnabled) {
        if (settings.pages.length === 0) {
            alert('âŒ SÃ¡ch cáº§n cÃ³ trang!\n\nVui lÃ²ng thÃªm Ã­t nháº¥t 1 trang cho sÃ¡ch hoáº·c táº¯t tÃ­nh nÄƒng sÃ¡ch.');
            return;
        }
        
        // // Kiá»ƒm tra xem cÃ³ Ã­t nháº¥t 1 trang cÃ³ áº£nh khÃ´ng
        // const hasValidPage = settings.pages.some(page => page.image && page.image.trim() !== '');
        // if (!hasValidPage) {
        //     alert('âŒ SÃ¡ch cáº§n cÃ³ trang!\n\nVui lÃ²ng thÃªm Ã­t nháº¥t 1 trang cÃ³ áº£nh cho sÃ¡ch hoáº·c táº¯t tÃ­nh nÄƒng sÃ¡ch.');
        //     return;
        // }
    }
    
    // Kiá»ƒm tra logic trang trÆ°á»›c khi Ã¡p dá»¥ng
    const totalPages = settings.pages.length;

    if (totalPages > 1 && totalPages % 2 === 0) {
        alert(`âŒ ${t('invalidPageStructure')}\n\n${t('currentPages', {total: totalPages})}\n${t('bookStructureGuide')}\n\n${t('pleaseAddOrRemovePage')}`);

        return;
    }

    // Cáº­p nháº­t settings tá»« form
    settings.music = document.getElementById('backgroundMusic').value;
    settings.countdown = parseInt(document.getElementById('countdownTime').value) || 3;
    settings.matrixText = document.getElementById('matrixText').value || createLoveLetterSettings().matrixText;
    settings.matrixColor1 = document.getElementById('matrixColor1').value;
    settings.matrixColor2 = document.getElementById('matrixColor2').value;
    settings.sequence = document.getElementById('sequenceText').value || createLoveLetterSettings().sequence;
    settings.sequenceColor = document.getElementById('sequenceColor').value;
    settings.gift = document.getElementById('giftImage').value;
    
    // LÆ°u máº«u mÃ u Ä‘Ã£ chá»n
    const activeButton = document.querySelector('.color-theme-btn.active');
    if (activeButton) {
        settings.colorTheme = activeButton.getAttribute('data-theme');
    }

    settings.enableBook = document.getElementById('enableBook').value === 'true';
    settings.enableHeart = document.getElementById('enableHeart').value === 'true';
    settings.isSave = document.getElementById('isSave')?.checked || false;
    
    // Cáº­p nháº­t tráº¡ng thÃ¡i global
    window.lastIsSaveState = settings.isSave;

    const newPages = [];
    settings.pages.forEach((page, index) => {
        const fileInput = document.getElementById(`pageImage${index}`);
        const contentInput = document.getElementById(`pageContent${index}`);

        const newPage = {};
        if (fileInput.files.length > 0) {
            newPage.image = URL.createObjectURL(fileInput.files[0]);
        } else {
            newPage.image = page.image;
        }
        if (contentInput) {
            newPage.content = contentInput.value;
        }
        newPages.push(newPage);
    });
    settings.pages = newPages;

    // Cáº­p nháº­t pricing
    if (window.pricingCalculator) {
        window.pricingCalculator.updateFromSettings(settings);
    }

    // Cáº­p nháº­t window.settings
    window.settings = settings;

    // Sá»­ dá»¥ng hÃ m reset chung
    resetWebsiteState();

    stopMusicPreview();

    // Close modal
    settingsModal.style.display = 'none';

    // Ensure website is started
    if (typeof startWebsite === 'function') {
        tryStartWebsiteWhenLandscape();;
    }
});

function isAndroid() {
    return /android/i.test(navigator.userAgent);
}
const fullscreenBtn = document.getElementById('fullscreenBtn');
fullscreenBtn.style.zIndex = 9009999;

function updateFullscreenBtnVisibility() {
    if (
        fullscreenBtn &&
        isAndroid() &&
        !document.fullscreenElement // Chá»‰ hiá»‡n náº¿u chÆ°a fullscreen
    ) {
        fullscreenBtn.style.display = 'block';

        // áº¨n nÃºt sau 3 giÃ¢y náº¿u chÆ°a báº¥m
        if (fullscreenBtn.hideTimeout) clearTimeout(fullscreenBtn.hideTimeout);
        fullscreenBtn.hideTimeout = setTimeout(() => {
            fullscreenBtn.style.display = 'none';
        }, 2500);
    } else if (fullscreenBtn) {
        fullscreenBtn.style.display = 'none';
        if (fullscreenBtn.hideTimeout) clearTimeout(fullscreenBtn.hideTimeout);
    }
}

updateFullscreenBtnVisibility();

fullscreenBtn.onclick = function () {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            elem.requestFullscreen();
        }
    } else {
        alert(t('fullscreenNotSupported'));
    }
    // áº¨n nÃºt ngay khi báº¥m
    fullscreenBtn.style.display = 'none';
    if (fullscreenBtn.hideTimeout) clearTimeout(fullscreenBtn.hideTimeout);
};

// áº¨n nÃºt náº¿u user chuyá»ƒn sang fullscreen báº±ng cÃ¡ch khÃ¡c
document.addEventListener('fullscreenchange', function () {
    updateFullscreenBtnVisibility();
});
function isLandscapeMode() {
    return window.innerWidth > window.innerHeight;
}

function tryStartWebsiteWhenLandscape() {
    if (window.isWebsiteReady && typeof startWebsite === 'function') {
        if (isLandscapeMode()) {
            startWebsite();
        } else {
            // Äá»£i Ä‘áº¿n khi landscape má»›i start
            window.addEventListener('resize', function onResize() {
                if (isLandscapeMode()) {
                    startWebsite();
                    window.removeEventListener('resize', onResize);
                }
            });
        }
    }
}

