// WebSocket Configuration
const SOCKET_CONFIG = {
  TIMEOUT: 20000,
  RECONNECTION_ATTEMPTS: 5,
  RECONNECTION_DELAY: 1000,
  PAYMENT_TIMEOUT: 300000
};

/**
 * Socket Manager Class - Quáº£n lÃ½ WebSocket connection
 */
class SocketManager {
  constructor() {
    this.socket = null;
    this.currentOrder = null;
    this.eventHandlers = new Map();
    this.isConnected = false;
  }

  /**
   * Khá»Ÿi táº¡o WebSocket connection
   */
  init() {
    if (typeof io === 'undefined') {
      return null;
    }

    try {
      this.socket = io(`https://dearlove-backend.onrender.com`, {
        transports: ['websocket', 'polling'],
        timeout: SOCKET_CONFIG.TIMEOUT,
        reconnection: true,
        reconnectionDelay: SOCKET_CONFIG.RECONNECTION_DELAY,
        reconnectionAttempts: SOCKET_CONFIG.RECONNECTION_ATTEMPTS
      });

      this._setupEventListeners();
      return this.socket;
    } catch (error) {
      console.error('Lá»—i khá»Ÿi táº¡o WebSocket:', error);
      return null;
    }
  }

  /**
   * Thiáº¿t láº­p event listeners
   */
  _setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      this.isConnected = true;
      this._handleReconnection();
    });

    this.socket.on('disconnect', () => {
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('ğŸ”Œ WebSocket connection error:', error);
      this.isConnected = false;
    });
  }

  /**
   * Xá»­ lÃ½ káº¿t ná»‘i láº¡i khi reconnect
   */
  _handleReconnection() {
    const currentOrderCode = localStorage.getItem('current_order_code');
    const isPaymentInProgress = localStorage.getItem('payment_in_progress') === 'true';
    
    if (currentOrderCode && isPaymentInProgress) {
      this.joinOrder(currentOrderCode);
    }
  }

  /**
   * Join vÃ o room theo dÃµi order
   */
  joinOrder(orderCode) {
    if (!this.socket || !this.isConnected) {
      console.error('âŒ Socket chÆ°a káº¿t ná»‘i');
      return false;
    }

    // Leave room cÅ© náº¿u cÃ³
    if (this.currentOrder && this.currentOrder !== orderCode) {
      this.leaveOrder(this.currentOrder);
    }

    this.socket.emit('join-order', orderCode);
    this.currentOrder = orderCode;
    return true;
  }

  /**
   * Leave khá»i room
   */
  leaveOrder(orderCode) {
    if (!this.socket || !this.isConnected) return;

    this.socket.emit('leave-order', orderCode);
    if (this.currentOrder === orderCode) {
      this.currentOrder = null;
    }
  }

  /**
   * ÄÄƒng kÃ½ event handler vá»›i cleanup
   */
  on(event, handler) {
    if (!this.socket) return;

    // LÆ°u handler Ä‘á»ƒ cÃ³ thá»ƒ remove sau
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event).push(handler);

    this.socket.on(event, handler);
  }

  /**
   * Remove event handler
   */
  off(event, handler) {
    if (!this.socket) return;

    this.socket.off(event, handler);
    
    if (this.eventHandlers.has(event)) {
      const handlers = this.eventHandlers.get(event);
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  /**
   * Cleanup táº¥t cáº£ event handlers
   */
  cleanup() {
    if (!this.socket) return;

    // Remove táº¥t cáº£ event handlers
    for (const [event, handlers] of this.eventHandlers) {
      handlers.forEach(handler => {
        this.socket.off(event, handler);
      });
    }
    this.eventHandlers.clear();

    // Leave current order
    if (this.currentOrder) {
      this.leaveOrder(this.currentOrder);
    }

    this.socket.disconnect();
    this.socket = null;
    this.currentOrder = null;
    this.isConnected = false;
  }

  /**
   * Kiá»ƒm tra tráº¡ng thÃ¡i káº¿t ná»‘i
   */
  isSocketConnected() {
    return this.socket && this.isConnected;
  }
}

// Táº¡o instance global
const socketManager = new SocketManager();

/**
 * Khá»Ÿi táº¡o WebSocket connection
 */
function initWebSocket() {
  const socket = socketManager.init();
  
  // LÆ°u reference cho backward compatibility
  window.socket = socketManager.socket;
  
  return socket;
}

/**
 * Cleanup payment state
 */
function cleanupPaymentState(orderCode, showError = false) {
  localStorage.removeItem('payment_in_progress');
  localStorage.removeItem('current_order_code');
  
  if (socketManager.currentOrder === orderCode) {
    socketManager.leaveOrder(orderCode);
  }
}

// Khai bÃ¡o global types Ä‘á»ƒ trÃ¡nh TypeScript errors
if (typeof window !== 'undefined') {
  window.socketManager = socketManager;
  window.initWebSocket = initWebSocket;
  window.cleanupPaymentState = cleanupPaymentState;
}

class PricingCalculator {
    constructor() {
        this.basePrices = {
            defaultMusic: 0,        // Nháº¡c ná»n máº·c Ä‘á»‹nh miá»…n phÃ­
            customMusic: 5000,      // Nháº¡c ná»n tÃ¹y chá»‰nh +5k
            bookEnabled: 20000,     // SÃ¡ch Ä‘Æ°á»£c báº­t +20k
            extraPage: 3000,        // Má»—i trang thÃªm (>10 trang) +3k
            heartEffect: 5000,      // Hiá»‡u á»©ng trÃ¡i tim +5k
            saveForever: 20000      // LÆ°u QR vÄ©nh viá»…n +20k
        };

        this.defaultSettings = {
            music: './music/our-song.mp3',
            enableBook: false,
            enableHeart: false,
            isSave: false,
            pages: []
        };
        this.selectedVoucher = null;
        this.vouchers = [];
        this.createPricingUI();
        this.initializeVoucherSystem(); // âœ… ThÃªm dÃ²ng nÃ y
        this.updatePricing();
    }

    createPricingUI() {
        // Táº¡o container cho pricing
        const pricingContainer = document.createElement('div');
        pricingContainer.id = 'pricingContainer';
        pricingContainer.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            background: linear-gradient(135deg,rgb(8, 26, 28),rgb(26, 73, 74));
            color: white;
            padding: 15px 20px;
            border-radius: 15px;
            box-shadow: 0 8px 32px rgba(61, 193, 213, 0.3);
            z-index: 10000;
            font-family: Arial, sans-serif;
            font-size: 14px;
            max-width: 300px;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            transition: all 0.3s ease;
        `;

        pricingContainer.innerHTML = `
    <div class = "pricing-header" style="display: flex; align-items: center; margin-bottom: 10px;">
        <span style="font-size: 18px; margin-right: 8px;">ğŸ’°</span>
        <strong style="font-size: 16px;">${t('pricingTitle')}</strong>
    </div>
    <div id="pricingDetails"></div>
    <!-- Voucher Section -->
    <div id="voucherSection" style="
        border-top: 1px solid rgba(255,255,255,0.3);
        margin-top: 10px;
        padding-top: 10px;
        display: none;
    ">
        <div style="display: flex; align-items: center; margin-bottom: 8px;">
            <span style="font-size: 14px; margin-right: 8px;">ğŸ«</span>
            <strong style="font-size: 14px;">${t('voucher')}</strong>
        </div>
        <div id="voucherList" style="
            max-height: 120px;
            overflow-y: auto;
            margin-bottom: 8px;
            font-size: 12px;
        "></div>
        <div id="voucherResult" style="
            padding: 6px 8px;
            background: rgba(255,255,255,0.1);
            border-radius: 4px;
            font-size: 12px;
            color: #4caf50;
            display: none;
        "></div>
    </div>
    <div style="margin: 10px 0;" class = "pricing-tip">
        <label for="tipAmount" style="font-size: 14px; color: #fff;">${t('tip')}</label>
        <input id="tipAmount" type="number" min="0" value="0" style="
            width: 80px;
            margin-left: 10px;
            padding: 4px 8px;
            border-radius: 4px;
            border: 1px solid #ccc;
            font-size: 14px;
        ">
    </div>
    <!-- Payment Method Section -->
    <div id="paymentMethodSection" style="
        border-top: 1px solid rgba(255,255,255,0.3);
        margin-top: 10px;
        padding-top: 10px;
        display: none;
    ">
        <div style="display: flex; align-items: center; margin-bottom: 8px;">
            <span style="font-size: 14px; margin-right: 8px;">ğŸ’³</span>
            <strong style="font-size: 14px;">${t('paymentMethod')}</strong>
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px;">
            <!-- PayOS Option -->
            <div class="payment-method-container" data-method="PAYOS" style="
                border: 2px solid rgba(255,255,255,0.3);
                border-radius: 8px;
                padding: 8px;
                cursor: pointer;
                transition: all 0.3s ease;
                background: rgba(255,255,255,0.05);
            ">
                <label style="display: flex; align-items: center; cursor: pointer; font-size: 13px; margin: 0;">
                    <input type="radio" name="paymentMethod" value="PAYOS" checked style="
                        margin-right: 10px;
                        transform: scale(1.2);
                    ">
                    <div style="flex: 1;">
                        <div style="display: flex; align-items: center; margin-bottom: 2px;">
                            <span style="margin-right: 8px; font-size: 16px;">ğŸ¦</span>
                            <strong style="font-size: 13px;">${t('bankPayment')}</strong>
                        </div>
                        <div style="
                            font-size: 11px;
                            color: rgba(255,255,255,0.7);
                            font-style: italic;
                        ">${t('bankPaymentDesc')}</div>
                    </div>
                </label>
            </div>
            
            <!-- PayPal Option -->
            <div class="payment-method-container" data-method="PAYPAL" style="
                border: 2px solid rgba(255,255,255,0.3);
                border-radius: 8px;
                padding: 8px;
                cursor: pointer;
                transition: all 0.3s ease;
                background: rgba(255,255,255,0.05);
            ">
                <label style="display: flex; align-items: center; cursor: pointer; font-size: 13px; margin: 0;">
                    <input type="radio" name="paymentMethod" value="PAYPAL" style="
                        margin-right: 10px;
                        transform: scale(1.2);
                    ">
                    <div style="flex: 1;">
                        <div style="display: flex; align-items: center; margin-bottom: 2px;">
                            <img src="image/paypal.jpg" style="margin-right: 8px; width: 16px; height: 16px; object-fit: contain;">
                            <strong style="font-size: 13px;">${t('paypalPayment')}</strong>
                        </div>
                        <div style="
                            font-size: 11px;
                            color: rgba(255,255,255,0.7);
                            font-style: italic;
                        ">${t('paypalPaymentDesc')}</div>
                    </div>
                </label>
            </div>
        </div>
    </div>
    <div style="border-top: 1px solid rgba(255,255,255,0.3); margin-top: 10px; padding-top: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
            <strong style="font-size: 16px;">${t('total')}</strong>
            <strong id="totalPrice" style="font-size: 18px; color: #ffeb3b;">0Ä‘</strong>
        </div>
        <button id="actionButton" style="
            width: 100%;
            padding: 12px 16px;
            border: none;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        ">${t('createWebsite')}</button>
    </div>
    <button id="togglePricing" style="
        position: absolute;
        top: 5px;
        right: 5px;
        background: none;
        border: none;
        color: red;
        font-size: 18px;
        cursor: pointer;
        padding: 5px;
        border-radius: 3px;
        opacity: 0.7;
    ">âˆ’</button>
`;

        document.body.appendChild(pricingContainer);

        // Toggle functionality
        const toggleBtn = document.getElementById('togglePricing');
        const pricingDetails = document.getElementById('pricingDetails');
        const voucherSection = document.getElementById('voucherSection');
        const paymentMethodSection = document.getElementById('paymentMethodSection');
        let isCollapsed = false;

        const tipInput = document.getElementById('tipAmount');
        if (tipInput) {
            tipInput.addEventListener('input', () => {
                // LÆ°u tip vÃ o settings (global hoáº·c window.settings)
                if (!window.settings) window.settings = {};
                window.settings.tip = parseInt(tipInput.value) || 0;
                this.updatePricing();
            });
        }

        toggleBtn.addEventListener('click', () => {
            isCollapsed = !isCollapsed;
            if (isCollapsed) {
                pricingDetails.style.display = 'none';
                voucherSection.style.display = 'none';
                paymentMethodSection.style.display = 'none';
                pricingContainer.style.padding = '10px 20px';
                toggleBtn.textContent = '+';
            } else {
                pricingDetails.style.display = 'block';
                // Chá»‰ hiá»ƒn thá»‹ voucher section náº¿u ngÆ°á»i dÃ¹ng Ä‘Ã£ Ä‘Äƒng nháº­p
                if (localStorage.getItem('user_uid')) {
                    voucherSection.style.display = 'block';
                }
                // Hiá»ƒn thá»‹ payment method section náº¿u cÃ³ giÃ¡ tiá»n
                if (this.currentTotal > 0) {
                    paymentMethodSection.style.display = 'block';
                }
                pricingContainer.style.padding = '15px 20px';
                toggleBtn.textContent = 'âˆ’';
            }
        });

        // Action button functionality
        const actionButton = document.getElementById('actionButton');
        actionButton.addEventListener('click', () => {
            this.handleActionButton();
        });

        // Payment method selection functionality
        setTimeout(() => {
            this.setupPaymentMethodSelection();
        }, 100);

        // Responsive design
        const mediaQuery = window.matchMedia("(max-height: 500px) and (orientation: landscape)");
        const adjustForLandscape = (e) => {
            if (e.matches) {
                pricingContainer.style.cssText += `
                    bottom: 10px;
                    left: 10px;
                    padding: 8px 12px;
                    font-size: 12px;
                    max-width: 200px;
                `;
            } else {
                pricingContainer.style.cssText = pricingContainer.style.cssText.replace(
                    /bottom: 10px;|left: 10px;|padding: 8px 12px;|font-size: 12px;|max-width: 200px;/g,
                    ''
                );
            }
        };

        mediaQuery.addListener(adjustForLandscape);
        adjustForLandscape(mediaQuery);
    }

    // âœ… Initialize voucher system
    initializeVoucherSystem() {

        // Kiá»ƒm tra Ä‘Äƒng nháº­p khi khá»Ÿi táº¡o
        const savedUID = localStorage.getItem('user_uid');
        if (savedUID) {
            const voucherSection = document.getElementById('voucherSection');
            if (voucherSection) {
                voucherSection.style.display = 'block';
            }
            this.loadUserVouchers();
        } else {
        }

        // Listen for voucher changes
        const voucherList = document.getElementById('voucherList');
        if (voucherList) {
            voucherList.addEventListener('change', (e) => {
                if (e.target.name === 'voucher') {
                    this.handleVoucherChange(e);
                }
            });
        }
    }

    // Setup payment method selection with hover effects
    setupPaymentMethodSelection() {
        const paymentMethodContainers = document.querySelectorAll('.payment-method-container');
        const paymentMethodRadios = document.querySelectorAll('input[name="paymentMethod"]');
        let updateTimeout = null;

        // Function to update visual state of all containers
        const updateVisualState = () => {
            paymentMethodContainers.forEach((container, index) => {
                const radio = paymentMethodRadios[index];
                if (radio.checked) {
                    container.style.border = '2px solid #4caf50';
                    container.style.background = 'rgba(76, 175, 80, 0.1)';
                    container.style.transform = 'translateY(0)';
                } else {
                    container.style.border = '2px solid rgba(255,255,255,0.3)';
                    container.style.background = 'rgba(255,255,255,0.05)';
                    container.style.transform = 'translateY(0)';
                }
            });
        };

        // Function to update pricing with debouncing
        const updatePricingWithDebounce = () => {
            // Clear existing timeout
            if (updateTimeout) {
                clearTimeout(updateTimeout);
            }
            
            // Set new timeout to update pricing after 100ms delay
            updateTimeout = setTimeout(() => {
                this.updatePricing();
            }, 100);
        };

        // Add click event listeners to containers
        paymentMethodContainers.forEach((container, index) => {
            const radio = paymentMethodRadios[index];
            
            // Click handler for container
            container.addEventListener('click', (e) => {
                // Prevent double-triggering if clicking on radio or label
                if (e.target.type === 'radio' || e.target.tagName === 'LABEL') {
                    return;
                }
                
                // Set the radio as checked
                radio.checked = true;
                
                // Update visual state and pricing
                updateVisualState();
                updatePricingWithDebounce();
            });

            // Hover effects
            container.addEventListener('mouseenter', () => {
                if (!radio.checked) {
                    container.style.border = '2px solid rgba(255,255,255,0.5)';
                    container.style.background = 'rgba(255,255,255,0.1)';
                    container.style.transform = 'translateY(-1px)';
                }
            });

            container.addEventListener('mouseleave', () => {
                if (!radio.checked) {
                    container.style.border = '2px solid rgba(255,255,255,0.3)';
                    container.style.background = 'rgba(255,255,255,0.05)';
                    container.style.transform = 'translateY(0)';
                }
            });

            // Radio change event
            radio.addEventListener('change', () => {
                updateVisualState();
                updatePricingWithDebounce();
            });
        });

        // Set initial state
        updateVisualState();
    }

    // Load user vouchers
    async loadUserVouchers() {

        const voucherList = document.getElementById('voucherList');
        const voucherResult = document.getElementById('voucherResult');

        if (!voucherList) {
            console.error('ğŸ« [VOUCHER LOAD] voucherList element not found');
            return;
        }

        voucherList.innerHTML = 'Äang táº£i voucher...';
        if (voucherResult) voucherResult.style.display = 'none';
        this.selectedVoucher = null;
        this.vouchers = [];

        const uid = localStorage.getItem('user_uid');
        if (!uid) {
            voucherList.innerHTML = `<span style="color:#e53935;">${t('needLoginVoucher')}</span>`;
            return;
        }

        try {
            const res = await fetch(`https://dearlove-backend.onrender.com/api/vouchers/saved/${uid}`);
            const data = await res.json();


            if (!data.success) {
                console.error('ğŸ« [VOUCHER LOAD] API returned error:', data.message);
                voucherList.innerHTML = `<span style="color:#e53935;">${data.message}</span>`;
                return;
            }

            if (!data.data || !data.data.length) {
                voucherList.innerHTML = `<span style="color:#888;">${t('noVoucher')}</span>`;
                return;
            }

            this.vouchers = data.data;

            voucherList.innerHTML = this.vouchers.map((v, idx) => `
    <div class="voucher-item" data-idx="${idx}" style="
        padding: 6px 8px;
        margin: 4px 0;
        border: 1px solid rgba(255,255,255,0.3);
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.3s ease;
    " onmouseover="this.style.background='rgba(255,255,255,0.1)'" onmouseout="this.style.background='transparent'">
        <input class="checkbox" type="checkbox" name="voucher" id="voucher_${idx}" style="margin-right: 8px;">
        <label for="voucher_${idx}" style="cursor: pointer; font-size: 11px;">
            <strong>${v.code}</strong> - ${t('voucherApplied', { code: v.code, discount: v.discountValue })}<br>
            <span style="color: #ccc;">HSD: ${new Date(v.expiredAt).toLocaleDateString()}</span>
        </label>
    </div>
`).join('');

            this.updatePricing();
        } catch (err) {
            console.error('ğŸ« [VOUCHER LOAD] Error loading vouchers:', err);
            voucherList.innerHTML = '<span style="color:#e53935;">KhÃ´ng thá»ƒ táº£i voucher!</span>';
        }
    }

    // Handle voucher selection
    handleVoucherChange(e) {

        const voucherList = document.getElementById('voucherList');
        const voucherResult = document.getElementById('voucherResult');

        if (!voucherList || !this.vouchers) return;

        const checkboxes = voucherList.querySelectorAll('input[name="voucher"]');
        const idx = Array.from(checkboxes).findIndex(cb => cb === e.target);

        if (e.target.checked) {
            // Bá» chá»n táº¥t cáº£, chá»‰ chá»n cÃ¡i vá»«a click
            checkboxes.forEach((cb, i) => cb.checked = i === idx);
            this.selectedVoucher = this.vouchers[idx];


            // Hiá»ƒn thá»‹ thÃ´ng tin voucher Ä‘Ã£ chá»n
            if (voucherResult) {
                voucherResult.innerHTML = t('voucherApplied', { code: this.selectedVoucher.code, discount: this.selectedVoucher.discountValue });
                voucherResult.style.display = 'block';
            }
        } else {
            // Náº¿u click vÃ o cÃ¡i Ä‘ang chá»n thÃ¬ há»§y chá»n háº¿t
            this.selectedVoucher = null;
            if (voucherResult) {
                voucherResult.style.display = 'none';
            }
        }

        this.updatePricing();
    }



    // Clear vouchers
    clearVouchers() {
        this.selectedVoucher = null;
        this.vouchers = [];

        const voucherSection = document.getElementById('voucherSection');
        const voucherResult = document.getElementById('voucherResult');
        const voucherList = document.getElementById('voucherList');

        if (voucherSection) voucherSection.style.display = 'none';
        if (voucherResult) voucherResult.style.display = 'none';
        if (voucherList) voucherList.innerHTML = '';

        this.updatePricing();
    }

    calculatePrice(currentSettings) {
        const items = [];
        let total = 0;

        // 1. Kiá»ƒm tra nháº¡c ná»n
        const isCustomMusic = currentSettings.music !== './music/our-song.mp3';
        if (isCustomMusic) {
            items.push({
                name: 'Nháº¡c ná»n tÃ¹y chá»‰nh',
                price: this.basePrices.customMusic,
                icon: 'ğŸµ'
            });
            total += this.basePrices.customMusic;
        }

        // 2. Kiá»ƒm tra sÃ¡ch
        if (currentSettings.enableBook) {
            items.push({
                name: 'SÃ¡ch ká»· niá»‡m',
                price: this.basePrices.bookEnabled,
                icon: 'ğŸ“–'
            });
            total += this.basePrices.bookEnabled;

            // Kiá»ƒm tra sá»‘ trang thÃªm (>10 trang)
            const totalPages = currentSettings.pages ? currentSettings.pages.length : 0;
            if (totalPages > 10) {
                const extraPages = totalPages - 10;
                const extraPagesCost = extraPages * this.basePrices.extraPage;
                items.push({
                    name: `Trang thÃªm (${extraPages} trang)`,
                    price: extraPagesCost,
                    icon: 'ğŸ“„'
                });
                total += extraPagesCost;
            }

            // 3. Kiá»ƒm tra hiá»‡u á»©ng trÃ¡i tim (chá»‰ khi cÃ³ sÃ¡ch)
            if (currentSettings.enableHeart) {
                items.push({
                    name: 'Hiá»‡u á»©ng trÃ¡i tim (trong sÃ¡ch)',
                    price: this.basePrices.heartEffect,
                    icon: 'ğŸ’•'
                });
                total += this.basePrices.heartEffect;
            }
        }

        // 4. Kiá»ƒm tra lÆ°u QR vÄ©nh viá»…n
        if (currentSettings.isSave) {
            items.push({
                name: 'LÆ°u QR vÄ©nh viá»…n',
                price: this.basePrices.saveForever,
                icon: 'ğŸ”’'
            });
            total += this.basePrices.saveForever;
        }

        // 4. Ãp dá»¥ng voucher náº¿u cÃ³
        let discount = 0;
        let finalPrice = total;

        if (this.selectedVoucher && total > 0) {
            discount = Math.round(total * this.selectedVoucher.discountValue / 100);
            finalPrice = total - discount;

            items.push({
                name: `Voucher ${this.selectedVoucher.code} (-${this.selectedVoucher.discountValue}%)`,
                price: -discount,
                icon: 'ğŸ«'
            });
        }

        // 5. Tiá»n tip
        const tip = currentSettings.tip ? parseInt(currentSettings.tip) : 0;
        if (tip > 0) {
            items.push({
                name: 'Tip cho tÃ¡c giáº£',
                price: tip,
                icon: 'ğŸ’¸'
            });
            total += tip;
            finalPrice += tip;
        }

        return { items, total, discount, finalPrice };
    }

    formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(price);
    }

    formatPriceUSD(price) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
        }).format(price);
    }

    updatePricing(currentSettings = null) {
        // Sá»­ dá»¥ng settings global náº¿u cÃ³, hoáº·c default settings
        const settingsToUse = currentSettings || window.settings || this.defaultSettings;

        // Cache DOM elements
        const pricingDetails = document.getElementById('pricingDetails');
        const totalPrice = document.getElementById('totalPrice');
        const actionButton = document.getElementById('actionButton');
        const tipInput = document.getElementById('tipAmount');
        const paymentMethodSection = document.getElementById('paymentMethodSection');

        if (!pricingDetails || !totalPrice || !actionButton) return;
        
        // Update tip if needed
        if (tipInput) {
            settingsToUse.tip = parseInt(tipInput.value) || 0;
        }
        
        // Láº¥y payment method hiá»‡n táº¡i
        const selectedPaymentMethod = this.getSelectedPaymentMethod();
        
        // Cache pricing calculation
        const pricing = this.calculatePrice(settingsToUse);
        
        // Cáº­p nháº­t chi tiáº¿t giÃ¡
        if (pricing.items.length === 0) {
            pricingDetails.innerHTML = `
        <div style="text-align: center; opacity: 0.8; font-style: italic;">
            ${t('defaultConfig')}
        </div>
    `;
        } else {
            pricingDetails.innerHTML = pricing.items.map(item => `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; padding: 5px 0;">
            <span style="display: flex; align-items: center;">
                <span style="margin-right: 5px;">${item.icon}</span>
                <span>${t(item.name) || item.name}</span>
            </span>
            <span style="font-weight: bold; color: ${item.price < 0 ? '#4caf50' : '#ffeb3b'};">
                ${item.price < 0 ? '' : '+'}${this.formatPrice(item.price)}
            </span>
        </div>
    `).join('');
        }

        // Cáº­p nháº­t tá»•ng giÃ¡ (sá»­ dá»¥ng finalPrice náº¿u cÃ³ voucher)
        const finalPrice = pricing.finalPrice !== undefined ? pricing.finalPrice : pricing.total;
        
        // Hiá»ƒn thá»‹ giÃ¡ tiá»n theo payment method
        const paypalNotice = document.getElementById('paypalNotice');
        
                        if (selectedPaymentMethod === 'PAYPAL' && finalPrice > 0) {
                    // PayPal: TÃ­nh tá»•ng tiá»n bao gá»“m tip (base $5 + tip trá»±c tiáº¿p nhÆ° USD)
                    const basePayPalAmount = 5; // Base amount for PayPal
                    const tipAmount = settingsToUse.tip ? parseInt(settingsToUse.tip) : 0;
                    const tipInUSD = tipAmount > 0 ? tipAmount : 0; // Tip trá»±c tiáº¿p nhÆ° USD, khÃ´ng cáº§n chuyá»ƒn Ä‘á»•i
                    const totalPayPalAmount = basePayPalAmount + tipInUSD;
                    
                    totalPrice.textContent = this.formatPriceUSD(totalPayPalAmount);
            
            // XÃ³a thÃ´ng bÃ¡o PayPal náº¿u cÃ³ (khÃ´ng cáº§n ná»¯a vÃ¬ Ä‘Ã£ hiá»ƒn thá»‹ trong totalPrice)
            if (paypalNotice) {
                paypalNotice.remove();
            }
        } else {
            // PayOS: Hiá»ƒn thá»‹ giÃ¡ VND
            totalPrice.textContent = this.formatPrice(finalPrice);
            
            // XÃ³a thÃ´ng bÃ¡o PayPal náº¿u cÃ³
            if (paypalNotice) {
                paypalNotice.remove();
            }
        }

        if (finalPrice > 0) {
            totalPrice.style.color = '#ff9800'; // mÃ u cam
            actionButton.textContent = t('payAndCreate');
            actionButton.style.cssText += `
        background: linear-gradient(135deg, #ff9800, #ffc107);
        color: white;
    `;
            
            // Hiá»ƒn thá»‹ section phÆ°Æ¡ng thá»©c thanh toÃ¡n khi cÃ³ giÃ¡ tiá»n
            if (paymentMethodSection) {
                paymentMethodSection.style.display = 'block';
                // Setup láº¡i payment method selection khi section Ä‘Æ°á»£c hiá»ƒn thá»‹ (chá»‰ khi cáº§n)
                if (!this.paymentMethodSetup) {
                    setTimeout(() => {
                        this.setupPaymentMethodSelection();
                        this.paymentMethodSetup = true;
                    }, 50);
                }
            }
        } else {
            totalPrice.style.color = '#4caf50';
            actionButton.textContent = t('createWebsite');
            actionButton.style.cssText += `
        background: linear-gradient(135deg, #4caf50, #66bb6a);
        color: white;
    `;
            
            // áº¨n section phÆ°Æ¡ng thá»©c thanh toÃ¡n khi miá»…n phÃ­
            if (paymentMethodSection) {
                paymentMethodSection.style.display = 'none';
                this.paymentMethodSetup = false; // Reset flag khi áº©n
            }
        }

        // LÆ°u trá»¯ giÃ¡ hiá»‡n táº¡i cho action button
        this.currentTotal = finalPrice;
        this.originalTotal = pricing.total;

    }

    // Láº¥y phÆ°Æ¡ng thá»©c thanh toÃ¡n Ä‘Æ°á»£c chá»n
    getSelectedPaymentMethod() {
        const selectedMethod = document.querySelector('input[name="paymentMethod"]:checked');
        return selectedMethod ? selectedMethod.value : 'PAYOS'; // Máº·c Ä‘á»‹nh lÃ  PAYOS
    }

    // Xá»­ lÃ½ khi click nÃºt action - LuÃ´n táº¡o free
    async handleActionButton() {
        const actionButton = document.getElementById('actionButton');
        const originalText = actionButton.textContent;

        // Disable button vÃ  hiá»ƒn thá»‹ loading
        actionButton.disabled = true;
        actionButton.style.opacity = '0.7';

        try {

            // âœ… Kiá»ƒm tra Ä‘Äƒng nháº­p trÆ°á»›c
            const userUid = localStorage.getItem('user_uid');
            if (!userUid) {
                this.showNotification(t('needLogin'), 'error');
                return;
            }

            // âœ… Validate tá»•ng tiá»n trÆ°á»›c khi lÃ m gÃ¬ khÃ¡c
            const selectedPaymentMethod = this.getSelectedPaymentMethod();
            if (this.currentTotal > 0 && this.currentTotal < 10000 && selectedPaymentMethod !== 'PAYPAL') {
                this.showNotification('âŒ Sá»‘ tiá»n thanh toÃ¡n tá»‘i thiá»ƒu lÃ  10.000 VNÄ!', 'error');
                return; // KhÃ´ng thá»±c hiá»‡n tiáº¿p
            }

            // âœ… PhÃ¢n biá»‡t Free vs Paid dá»±a trÃªn giÃ¡ tiá»n
            if (this.currentTotal > 0) {
                // CÃ³ giÃ¡ tiá»n - xá»­ lÃ½ thanh toÃ¡n
                actionButton.textContent = 'â³ Äang xá»­ lÃ½ thanh toÃ¡n...';
                await this.handlePaidCreation();
            } else {
                // Miá»…n phÃ­ - táº¡o trá»±c tiáº¿p
                actionButton.textContent = 'â³ Äang táº¡o...';
                await this.handleFreeCreation();
            }
        } catch (error) {
            console.error('Error in handleActionButton:', error);
            this.showNotification('âŒ CÃ³ lá»—i xáº£y ra!', 'error');
        } finally {
            // Reset button
            actionButton.disabled = false;
            actionButton.textContent = originalText;
            actionButton.style.opacity = '1';
        }
    }

    // Xá»­ lÃ½ táº¡o free
    async handleFreeCreation() {
        try {
            // Log trÆ°á»›c khi táº¡o

            // Láº¥y settings
            let settingsToUse = this.getCurrentSettingsFromModal() || window.settings || this.defaultSettings;

            // Validate trang sÃ¡ch
            if (settingsToUse.enableBook) {
                const totalPages = settingsToUse.pages?.length || 0;
                if (totalPages > 1 && totalPages % 2 === 0) {
                    this.showNotification(`âŒ Cáº¥u trÃºc trang khÃ´ng há»£p lá»‡! Hiá»‡n táº¡i cÃ³ ${totalPages} trang. Vui lÃ²ng thÃªm hoáº·c xÃ³a 1 trang Ä‘á»ƒ táº¡o cáº¥u trÃºc há»£p lá»‡.`, 'error');
                    return;
                }
            }

            // Táº¡o orderCode unique
            const orderCode = this.generateOrderCode();

            // Hiá»ƒn thá»‹ progress
            let progressNotification = null;
            if (settingsToUse.enableBook && settingsToUse.pages?.length > 0) {
                progressNotification = this.showProgressNotification('ğŸ“¤ Äang upload áº£nh trang sÃ¡ch...');
            }

            // Chuáº©n bá»‹ settings hoÃ n chá»‰nh
            const completeSettings = this.prepareCompleteSettings(settingsToUse);

            // Cáº­p nháº­t progress
            if (progressNotification) {
                this.updateProgressNotification(progressNotification, 'ğŸŒ Äang táº¡o website...');
            }

            // Táº¡o website
            const websiteResult = await window.loveLetterAPI.createLoveLetterWebsite(completeSettings, 'Free');

            if (!websiteResult.success) {
                throw new Error(websiteResult.error || 'KhÃ´ng thá»ƒ táº¡o website');
            }

            // Táº¡o sáº£n pháº©m
            if (progressNotification) {
                this.updateProgressNotification(progressNotification, 'ğŸ“¦ Äang táº¡o sáº£n pháº©m...');
            }

            const productData = this.createProductData(websiteResult.websiteId, orderCode, 'FREE', 0);
            const productResult = await this.createProduct(productData);

            // Xá»­ lÃ½ voucher náº¿u cÃ³ (cho cáº£ FREE)
            if (this.selectedVoucher) {
                if (progressNotification) {
                    this.updateProgressNotification(progressNotification, 'ğŸ« Äang Ã¡p dá»¥ng voucher...');
                }
                await this.applyVoucher(orderCode);
            }

            // XÃ³a progress
            if (progressNotification) {
                this.removeProgressNotification(progressNotification);
            }

            // Hiá»ƒn thá»‹ káº¿t quáº£ thÃ nh cÃ´ng
            this.showSuccessResult(websiteResult.websiteId, 0);

            // ÄÃ³ng modal vÃ  báº¯t Ä‘áº§u website
            this.finishCreation();
        } catch (error) {
            console.error('âŒ [CATCH ERROR] Error creating website:', error);
            console.error('âŒ [CATCH ERROR] Error stack:', error.stack);
            this.showNotification('âŒ Lá»—i khi táº¡o website: ' + error.message, 'error');
        }
    }



    // âœ… ThÃªm hÃ m xá»­ lÃ½ thanh toÃ¡n
    async handlePaidCreation() {
        try {

            // Láº¥y settings
            let settingsToUse = this.getCurrentSettingsFromModal() || window.settings || this.defaultSettings;
            
            // Æ¯u tiÃªn sá»­ dá»¥ng tráº¡ng thÃ¡i checkbox Ä‘Ã£ lÆ°u
            if (window.lastIsSaveState !== undefined) {
                settingsToUse.isSave = window.lastIsSaveState;
            }
        
            // Validate trang sÃ¡ch
            if (settingsToUse.enableBook) {
                const totalPages = settingsToUse.pages?.length || 0;
                if (totalPages > 1 && totalPages % 2 === 0) {
                    this.showNotification(`âŒ Cáº¥u trÃºc trang khÃ´ng há»£p lá»‡! Hiá»‡n táº¡i cÃ³ ${totalPages} trang. Vui lÃ²ng thÃªm hoáº·c xÃ³a 1 trang Ä‘á»ƒ táº¡o cáº¥u trÃºc há»£p lá»‡.`, 'error');
                    return;
                }
            }

            // Táº¡o orderCode unique
            const orderCode = this.generateOrderCode();

            // Hiá»ƒn thá»‹ progress
            let progressNotification = null;
            if (settingsToUse.enableBook && settingsToUse.pages?.length > 0) {
                progressNotification = this.showProgressNotification('ğŸ“¤ Äang upload áº£nh trang sÃ¡ch...');
            }

            // Chuáº©n bá»‹ settings hoÃ n chá»‰nh
            const completeSettings = this.prepareCompleteSettings(settingsToUse);

            // Cáº­p nháº­t progress
            if (progressNotification) {
                this.updateProgressNotification(progressNotification, 'ğŸŒ Äang táº¡o website...');
            }

            // Táº¡o website
            const websiteResult = await window.loveLetterAPI.createLoveLetterWebsite(completeSettings, 'PAID');

            if (!websiteResult.success) {
                throw new Error(websiteResult.error || 'KhÃ´ng thá»ƒ táº¡o website');
            }

            // Táº¡o sáº£n pháº©m vá»›i status PENDING
            if (progressNotification) {
                this.updateProgressNotification(progressNotification, 'ğŸ“¦ Äang táº¡o sáº£n pháº©m...');
            }

            const productData = this.createProductData(websiteResult.websiteId, orderCode, 'PENDING', this.originalTotal);
            const productResult = await this.createProduct(productData);

            // Xá»­ lÃ½ voucher náº¿u cÃ³
            let finalPrice = this.originalTotal;
            if (this.selectedVoucher) {
                if (progressNotification) {
                    this.updateProgressNotification(progressNotification, 'ğŸ« Äang Ã¡p dá»¥ng voucher...');
                }
                try {
                    await this.applyVoucher(orderCode);
                    finalPrice = this.currentTotal; // GiÃ¡ sau khi Ã¡p dá»¥ng voucher
                } catch (error) {
                    console.error('Lá»—i Ã¡p dá»¥ng voucher:', error);
                    this.showNotification('âš ï¸ Lá»—i Ã¡p dá»¥ng voucher, tiáº¿p tá»¥c thanh toÃ¡n vá»›i giÃ¡ gá»‘c', 'warning');
                }
            }

            // XÃ³a progress
            if (progressNotification) {
                this.removeProgressNotification(progressNotification);
            }

            // Xá»­ lÃ½ thanh toÃ¡n
            if (finalPrice > 0) {
                const paymentMethod = this.getSelectedPaymentMethod();
                await this.processPayment(orderCode, finalPrice, websiteResult.websiteId, paymentMethod);
            } else {
                // TrÆ°á»ng há»£p voucher lÃ m giÃ¡ = 0
                this.showSuccessResult(websiteResult.websiteId, 0);
                this.finishCreation();
            }

        } catch (error) {
            console.error('âŒ [PAID CATCH] Error in paid creation:', error);
            this.showNotification('âŒ Lá»—i thanh toÃ¡n: ' + error.message, 'error');
        }
    }

    // Táº¡o orderCode unique
    generateOrderCode() {
        const firstDigit = Math.floor(1 + Math.random() * 9);
        const orderCode = firstDigit.toString() + Date.now().toString().slice(-8) + Math.floor(100 + Math.random() * 900);
        return orderCode;
    }

    // Chuáº©n bá»‹ settings hoÃ n chá»‰nh
    prepareCompleteSettings(settingsToUse) {
    
        const completeSettings = {
            music: settingsToUse.music || './music/our-song.mp3',
            countdown: settingsToUse.countdown || 3,
            matrixText: settingsToUse.matrixText || 'UTKUHELIN',
            matrixColor1: settingsToUse.matrixColor1 || '#ffb6c1',
            matrixColor2: settingsToUse.matrixColor2 || '#ffc0cb',
            sequence: settingsToUse.sequence || 'HazÄ±r mÄ±sÄ±n?|Bu kÃ¼Ã§Ã¼k site|sadece senin iÃ§in|Utkuâ€™dan|Helinâ€™e|â™¡',
            sequenceColor: settingsToUse.sequenceColor || '#d39b9b',
            gift: settingsToUse.gift || '',
            enableBook: settingsToUse.enableBook !== undefined ? settingsToUse.enableBook : false,
            enableHeart: settingsToUse.enableHeart !== undefined ? settingsToUse.enableHeart : false,
            isSave: settingsToUse.isSave !== undefined ? settingsToUse.isSave : false,
            pages: settingsToUse.pages || []
        };
        
        return completeSettings;
    }


    // Táº¡o dá»¯ liá»‡u sáº£n pháº©m
    createProductData(websiteId, orderCode, status, price) {
        const userUid = localStorage.getItem('user_uid');
        const productLink = window.location.origin + window.location.pathname + '?websiteId=' + websiteId;

        return {
            uid: userUid,
            orderCode: orderCode.toString(),
            name: "Helin'e KÃ¼Ã§Ã¼k Bir SÃ¼rpriz",
            type: "Love Letter",
            price: price,
            images: "https://cdn.deargift.online/uploads/Screenshot%202025-07-08%20123133.png",
            linkproduct: productLink,
            configId: websiteId,
            status: status,
            createdAt: new Date()
        };
    }

    // Táº¡o sáº£n pháº©m
    async createProduct(productData) {
        try {
            const res = await fetch('https://dearlove-backend.onrender.com/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });

            const data = await res.json();
            if (data.success) {
                return data.data;
            } else {
                throw new Error(data.message || 'Lá»—i khi táº¡o sáº£n pháº©m');
            }
        } catch (error) {
            throw new Error('Lá»—i khi táº¡o sáº£n pháº©m: ' + error.message);
        }
    }

    // Ãp dá»¥ng voucher
    async applyVoucher(orderCode) {
        try {
            const userUid = localStorage.getItem('user_uid');
            const voucherRes = await fetch('https://dearlove-backend.onrender.com/api/vouchers/apply', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    uid: userUid,
                    code: this.selectedVoucher.code,
                    orderCode: orderCode.toString()
                })
            });

            const voucherData = await voucherRes.json();
            if (!voucherData.success) {
                throw new Error(voucherData.message || 'Ãp dá»¥ng voucher tháº¥t báº¡i!');
            }

            this.showNotification('âœ… Ãp dá»¥ng voucher thÃ nh cÃ´ng!', 'success');
            return voucherData;
        } catch (error) {
            console.error('âŒ [VOUCHER] Error applying voucher:', error);
            throw error;
        }
    }

    // Xá»­ lÃ½ thanh toÃ¡n
    async processPayment(orderCode, amount, websiteId, paymentMethod = 'PAYOS') {
        try {

            const userUid = localStorage.getItem('user_uid');
            const customerEmail = localStorage.getItem('user_email') || '';

            // TÃ­nh toÃ¡n amount cho PayPal bao gá»“m tip
                            let finalAmount = amount;
                if (paymentMethod === 'PAYPAL') {
                    const basePayPalAmount = 5; // Base amount for PayPal
                    const tipInput = document.getElementById('tipAmount');
                    const tipAmount = tipInput ? (parseInt(tipInput.value) || 0) : 0;
                    const tipInUSD = tipAmount > 0 ? tipAmount : 0; // Tip trá»±c tiáº¿p nhÆ° USD, khÃ´ng cáº§n chuyá»ƒn Ä‘á»•i
                    finalAmount = basePayPalAmount + tipInUSD;
                }

            const paymentData = {
                amount: finalAmount,
                description: "Utku'dan Helin'e kÃ¼Ã§Ã¼k bir dijital aÅŸk mektubu",
                orderCode: Number(orderCode),
                uid: userUid,
                customerEmail: customerEmail,
                paymentMethod: paymentMethod // ThÃªm phÆ°Æ¡ng thá»©c thanh toÃ¡n
            };
            // LÆ°u orderCode vÃ o localStorage Ä‘á»ƒ WebSocket cÃ³ thá»ƒ sá»­ dá»¥ng
            localStorage.setItem('current_order_code', orderCode);

            const paymentMethodText = paymentMethod === 'PAYPAL' ? 'PAYPAL' : 'PAYOS';
            this.showNotification(`ğŸ”„ Äang chuyá»ƒn Ä‘áº¿n trang thanh toÃ¡n ${paymentMethodText}...`, 'info');

            const paymentRes = await fetch('https://dearlove-backend.onrender.com/api/payment/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(paymentData)
            });

            const paymentResult = await paymentRes.json();
            
            // Xá»­ lÃ½ Ä‘Æ¡n cÅ© - cáº­p nháº­t orderCode náº¿u backend tráº£ vá» Ä‘Æ¡n cÅ©
            if (paymentResult.data?.isExistingOrder && paymentResult.data?.orderCode) {
                const oldOrderCode = paymentResult.data.orderCode;
                
                // Cáº­p nháº­t orderCode trong localStorage
                localStorage.setItem('current_order_code', oldOrderCode);
                
                // Cáº­p nháº­t orderCode Ä‘á»ƒ sá»­ dá»¥ng cho WebSocket
                orderCode = oldOrderCode;
            }
            
            // Xá»­ lÃ½ response theo paymentMethod
            let checkoutUrl = '';
            if (paymentMethod === 'PAYPAL') {
                // PayPal tráº£ vá» data.checkoutUrl
                checkoutUrl = paymentResult.data?.checkoutUrl;
            } else {
                // PayOS tráº£ vá» checkoutUrl trá»±c tiáº¿p
                checkoutUrl = paymentResult.data?.checkoutUrl || paymentResult.checkoutUrl;
            }
            
            if (!checkoutUrl) {
                throw new Error('KhÃ´ng nháº­n Ä‘Æ°á»£c URL thanh toÃ¡n');
            }

            // Hiá»ƒn thá»‹ thanh toÃ¡n theo phÆ°Æ¡ng thá»©c
            if (paymentMethod === 'PAYPAL') {
                // PayPal: Má»Ÿ trong tab má»›i
                this.showPayPalPayment(checkoutUrl, websiteId, amount);
            } else {
                // PayOS: Hiá»ƒn thá»‹ trong iframe
                this.showPaymentModal(checkoutUrl, websiteId, amount);
            }

        } catch (error) {
            throw new Error('Lá»—i xá»­ lÃ½ thanh toÃ¡n: ' + error.message);
        }
    }

    showPaymentModal(checkoutUrl, websiteId, amount) {
        let paymentModal = document.getElementById('paymentModal');
        if (!paymentModal) {
            paymentModal = document.createElement('div');
            paymentModal.id = 'paymentModal';
            paymentModal.style.cssText = `
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.5);
            z-index: 1000;
        `;

            paymentModal.innerHTML = `
            <div style="position:relative; margin: 5% auto; width: 90%; max-width: 800px; background:white; padding:20px; border-radius:10px;">
                <button id="paymentModalClose" style="position:absolute;top:10px;right:10px;">âœ–</button>
                <iframe id="paymentIframe" style="width:100%; height:600px; border:none;"></iframe>
            </div>
        `;

            document.body.appendChild(paymentModal);
        }

        // Äáº£m báº£o nÃºt Ä‘Ã³ng vÃ  iframe luÃ´n tá»“n táº¡i
        const closeBtn = paymentModal.querySelector('#paymentModalClose');
        const iframe = paymentModal.querySelector('#paymentIframe');
        if (iframe) iframe.src = checkoutUrl;
        paymentModal.style.display = 'block';

        if (closeBtn) {
            closeBtn.onclick = () => {
                paymentModal.style.display = 'none';
            };
        }

        // Khá»Ÿi táº¡o WebSocket náº¿u chÆ°a cÃ³
        if (!window.socketManager || !window.socketManager.isSocketConnected()) {
            window.initWebSocket();
        }

        // Láº¥y orderCode tá»« localStorage hoáº·c táº¡o má»›i
        const orderCode = localStorage.getItem('current_order_code') || this.generateOrderCode();
        
        // Set flag Ä‘ang trong quÃ¡ trÃ¬nh thanh toÃ¡n
        localStorage.setItem('payment_in_progress', 'true');
        localStorage.setItem('current_order_code', orderCode);

        // Láº¯ng nghe káº¿t quáº£ thanh toÃ¡n
        return new Promise((resolve, reject) => {
            let iframeLoaded = false;
            let wsMessageReceived = false;
            
            // HÃ m kiá»ƒm tra vÃ  xá»­ lÃ½ káº¿t quáº£
            const checkAndProcessResult = () => {
                if (iframeLoaded && wsMessageReceived) {
                    // Cáº£ iframe vÃ  WebSocket Ä‘á»u sáºµn sÃ ng
                }
            };
            
            // Set iframe events cho PAYOS
            iframe.onload = () => {
                iframeLoaded = true;
                checkAndProcessResult();
            };
            
            iframe.onerror = () => {
            };
            
            iframe.onbeforeunload = () => {
            };
            
            // Láº¯ng nghe WebSocket event cho PAYOS
            if (window.socketManager && window.socketManager.isSocketConnected()) {
                window.socketManager.joinOrder(orderCode);
                
                const paymentStatusHandler = (data) => {
                    if (String(data.orderCode) === String(orderCode)) {
                        wsMessageReceived = true;
                        
                        if (data.status === 'PAID') {
                            window.cleanupPaymentState(orderCode, false);
                            paymentModal.style.display = 'none';
                            this.showSuccessResult(websiteId, amount);
                            this.finishCreation();
                            window.socketManager.off('payment_status_update', paymentStatusHandler);
                            resolve();
                        } else if (data.status === 'CANCELLED') {
                            window.cleanupPaymentState(orderCode, false);
                            paymentModal.style.display = 'none';
                            this.showNotification('Thanh toÃ¡n Ä‘Ã£ bá»‹ há»§y', 'warning');
                            window.socketManager.off('payment_status_update', paymentStatusHandler);
                            reject(new Error('Thanh toÃ¡n bá»‹ há»§y'));
                        } else if (data.status === 'failed') {
                            window.cleanupPaymentState(orderCode, false);
                            paymentModal.style.display = 'none';
                            this.showNotification('âŒ Thanh toÃ¡n tháº¥t báº¡i. Vui lÃ²ng thá»­ láº¡i.', 'error');
                            window.socketManager.off('payment_status_update', paymentStatusHandler);
                            reject(new Error(data.message || 'Thanh toÃ¡n tháº¥t báº¡i!'));
                        }
                    } else {
                    }
                };
                
                window.socketManager.on('payment_status_update', paymentStatusHandler);
            } else {
                console.error('âŒ WebSocket chÆ°a Ä‘Æ°á»£c khá»Ÿi táº¡o!');
                reject(new Error('WebSocket connection error!'));
            }
            
            // Fallback: Timeout sau 5 phÃºt
            setTimeout(() => {
                if (!wsMessageReceived) {
                    window.cleanupPaymentState(orderCode, false);
                    this.showNotification('Timeout - KhÃ´ng thá»ƒ xÃ¡c Ä‘á»‹nh tráº¡ng thÃ¡i thanh toÃ¡n!', 'warning');
                    reject(new Error('Timeout - KhÃ´ng thá»ƒ xÃ¡c Ä‘á»‹nh tráº¡ng thÃ¡i thanh toÃ¡n!'));
                }
            }, 300000); // 5 phÃºt
        });
    }

    showPayPalPayment(checkoutUrl, websiteId, amount) {
        // PayPal: Äiá»u hÆ°á»›ng trá»±c tiáº¿p thay vÃ¬ popup
        
        // Láº¥y orderCode tá»« localStorage hoáº·c táº¡o má»›i
        const orderCode = localStorage.getItem('current_order_code') || this.generateOrderCode();
        
        // Set flag Ä‘ang trong quÃ¡ trÃ¬nh thanh toÃ¡n
        localStorage.setItem('payment_in_progress', 'true');
        localStorage.setItem('current_order_code', orderCode);

        // Cleanup socket state trÆ°á»›c khi Ä‘iá»u hÆ°á»›ng
        if (window.socketManager) {
            // Leave current order náº¿u cÃ³
            if (window.socketManager.currentOrder) {
                window.socketManager.leaveOrder(window.socketManager.currentOrder);
            }
            
            // Cleanup táº¥t cáº£ event handlers
            window.socketManager.cleanup();
        }

        // Hiá»ƒn thá»‹ thÃ´ng bÃ¡o trÆ°á»›c khi Ä‘iá»u hÆ°á»›ng
        this.showNotification('ğŸ”„ Äang chuyá»ƒn Ä‘áº¿n trang thanh toÃ¡n PayPal...', 'info');

        // Äiá»u hÆ°á»›ng trá»±c tiáº¿p Ä‘áº¿n trang PayPal
        window.location.href = checkoutUrl;
    }

    showSuccessResult(websiteId, price) {
        const shareableURL = window.loveLetterAPI.createShareableURL(websiteId);
        
        // Láº¥y payment method Ä‘á»ƒ hiá»ƒn thá»‹ Ä‘Ãºng Ä‘Æ¡n vá»‹ tiá»n tá»‡
        const selectedPaymentMethod = this.getSelectedPaymentMethod();
        let priceText;
        
        if (price > 0) {
                                if (selectedPaymentMethod === 'PAYPAL') {
                        // PayPal: TÃ­nh tá»•ng tiá»n bao gá»“m tip (base $5 + tip trá»±c tiáº¿p nhÆ° USD)
                        const basePayPalAmount = 5; // Base amount for PayPal
                        const tipInput = document.getElementById('tipAmount');
                        const tipAmount = tipInput ? (parseInt(tipInput.value) || 0) : 0;
                        const tipInUSD = tipAmount > 0 ? tipAmount : 0; // Tip trá»±c tiáº¿p nhÆ° USD, khÃ´ng cáº§n chuyá»ƒn Ä‘á»•i
                        const totalPayPalAmount = basePayPalAmount + tipInUSD;
                        priceText = `<span style="color:#6c63ff;font-weight:bold;">${this.formatPriceUSD(totalPayPalAmount)}</span>`;
                    } else {
                // PayOS: Hiá»ƒn thá»‹ giÃ¡ VND
                priceText = `<span style="color:#6c63ff;font-weight:bold;">${price.toLocaleString()} VNÄ</span>`;
            }
        } else {
            priceText = `<span style="color:#4caf50;font-weight:bold;">${t('free')}</span>`;
        }

        // Hiá»ƒn thá»‹ thÃ´ng bÃ¡o thÃ nh cÃ´ng
        this.showNotification('ğŸ‰ Táº¡o website thÃ nh cÃ´ng!', 'success');

        // Hiá»ƒn thá»‹ section chia sáº»
        this.showShareSection(websiteId);

        // Táº¡o notification vá»›i thÃ´ng tin chi tiáº¿t
        const successNotification = document.createElement('div');
        successNotification.className = 'success-notification-popup';
        successNotification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 20px;
        border-radius: 10px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        z-index: 10006;
        max-width: 400px;
        text-align: center;
    `;

        successNotification.innerHTML = `
    <h3 style="color: #4caf50; margin-bottom: 15px;">${t('createSuccess')}</h3>
    <div style="margin-bottom: 15px;">
        <strong>${t('price')}</strong> ${priceText}
    </div>
    <div style="margin-bottom: 15px;">
        <strong>${t('shareLink')}</strong>
        <div style="
            background: #f5f5f5;
            padding: 10px;
            border-radius: 5px;
            word-break: break-all;
            font-size: 12px;
            margin-top: 5px;
        ">${shareableURL}</div>
    </div>
    <div style="display: flex; gap: 10px; justify-content: center;">
        <button id="copySuccessLinkBtn" style="
            background: #2196f3;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 5px;
            cursor: pointer;
        ">${t('copyLink')}</button>
        <button id="openSuccessLinkBtn" style="
            background: #4caf50;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 5px;
            cursor: pointer;
        ">${t('viewWebsite')}</button>
          <button id="heartQrBtn" style="
        background: #ff4081;
        color: #fff;
       padding: 8px 16px;
            border-radius: 5px;
            cursor: pointer;
    ">${t('heartQr')}</button>
        <button id="closeSuccessNotificationBtn" style="
            background: #f44336;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 5px;
            cursor: pointer;
        ">${t('close')}</button>
       
    </div>
    <div style="margin-top: 22px; padding: 14px 10px 8px 10px; background: linear-gradient(90deg,#f9fafc,#f3e7fa 70%); border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px;">
            <img src="https://cdn-icons-png.flaticon.com/512/3046/3046125.png" alt="TikTok" style="width:28px;height:28px;">
            <span style="font-size: 15px; color: #222; font-weight: 500;">
                ${t('thanks')}
            </span>
        </div>
        <a href="https://www.tiktok.com/@iamtritoan?is_from_webapp=1&sender_device=pc" target="_blank" style="
            display: inline-block;
            margin-top: 4px;
            background: linear-gradient(90deg,#ff0050,#00f2ea 80%);
            color: #fff;
            font-weight: bold;
            padding: 8px 18px;
            border-radius: 30px;
            text-decoration: none;
            font-size: 16px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
            transition: background 0.2s;
        " onmouseover="this.style.background='#00f2ea'" onmouseout="this.style.background='linear-gradient(90deg,#ff0050,#00f2ea 80%)'">
            ${t('tiktokBtn')}
        </a>
    </div>
   
`;
        // ...existing code...

        // Sau khi gÃ¡n innerHTML, thÃªm sá»± kiá»‡n cho nÃºt QR
        const heartQrBtn = successNotification.querySelector('#heartQrBtn');
        if (heartQrBtn) {
            heartQrBtn.onclick = () => {
                navigator.clipboard.writeText(shareableURL).then(() => {
                    this.showNotification(t('heartQrCopy'), 'success');
                    window.open('https://deargift.online/heartqr.html', '_blank');
                }).catch(() => {
                    window.open('https://deargift.online/heartqr.html', '_blank');
                });
            };
        }

        document.body.appendChild(successNotification);

        // GÃ¡n sá»± kiá»‡n cho cÃ¡c nÃºt
        const copyBtn = successNotification.querySelector('#copySuccessLinkBtn');
        const openBtn = successNotification.querySelector('#openSuccessLinkBtn');
        const closeBtn = successNotification.querySelector('#closeSuccessNotificationBtn');
        if (copyBtn) {
            copyBtn.onclick = () => {
                navigator.clipboard.writeText(shareableURL).then(() => {
                    this.showNotification(t('copySuccess'), 'success');
                });
            };
        }
        if (openBtn) {
            openBtn.onclick = () => {
                window.open(shareableURL, '_blank');
            };
        }
        if (closeBtn) {
            closeBtn.onclick = () => {
                if (successNotification.parentNode) {
                    successNotification.parentNode.removeChild(successNotification);
                }
            };
        }
    }

    // HoÃ n thÃ nh quÃ¡ trÃ¬nh táº¡o
    finishCreation() {
        // ÄÃ³ng modal settings
        const settingsModal = document.getElementById('settingsModal');
        if (settingsModal) {
            settingsModal.style.display = 'none';
        }

        // Báº¯t Ä‘áº§u website
        if (typeof startWebsite === 'function') {
            startWebsite();
        }
    }


    getCurrentSettingsFromModal() {
        // Kiá»ƒm tra xem modal cÃ³ Ä‘ang má»Ÿ khÃ´ng
        const settingsModal = document.getElementById('settingsModal');
        if (!settingsModal || settingsModal.style.display === 'none') {
            // Ngay cáº£ khi modal Ä‘Ã£ Ä‘Ã³ng, váº«n láº¥y giÃ¡ trá»‹ tá»« form náº¿u cÃ³ thá»ƒ
        }


        try {
            // Láº¥y settings tá»« modal form (ngay cáº£ khi modal Ä‘Ã£ Ä‘Ã³ng)
            const isSaveElement = document.getElementById('isSave');
            const isSaveValue = isSaveElement?.checked || window.lastIsSaveState || false;
            
            const modalSettings = {
                music: document.getElementById('backgroundMusic')?.value || './music/our-song.mp3',
                countdown: parseInt(document.getElementById('countdownTime')?.value) || 3,
                matrixText: document.getElementById('matrixText')?.value || 'UTKUHELIN',
                matrixColor1: document.getElementById('matrixColor1')?.value || '#ffb6c1',
                matrixColor2: document.getElementById('matrixColor2')?.value || '#ffc0cb',
                sequence: document.getElementById('sequenceText')?.value || 'HazÄ±r mÄ±sÄ±n?|Bu kÃ¼Ã§Ã¼k site|sadece senin iÃ§in|Utkuâ€™dan|Helinâ€™e|â™¡',
                sequenceColor: document.getElementById('sequenceColor')?.value || '#d39b9b',
                gift: document.getElementById('giftImage')?.value || '',
                enableBook: document.getElementById('enableBook')?.value === 'true',
                enableHeart: document.getElementById('enableHeart')?.value === 'true',
                isSave: isSaveValue,
                pages: this.getPagesFromModal()
            };

            return modalSettings;
        } catch (error) {
            console.error('âŒ [DEBUG] Error in getCurrentSettingsFromModal:', error);
            return null;
        }
    }

    // ThÃªm function Ä‘á»ƒ láº¥y pages tá»« modal
    getPagesFromModal() {
        try {
            const pages = [];
            const modalSettings = window.settings || this.defaultSettings;

            // Láº¥y sá»‘ lÆ°á»£ng trang tá»« settings hiá»‡n táº¡i
            const currentPages = modalSettings.pages || [];

            currentPages.forEach((page, index) => {
                const fileInput = document.getElementById(`pageImage${index}`);
                const contentInput = document.getElementById(`pageContent${index}`);

                const newPage = {};

                // Kiá»ƒm tra cÃ³ file má»›i Ä‘Æ°á»£c chá»n khÃ´ng
                if (fileInput && fileInput.files.length > 0) {
                    // Táº¡o URL táº¡m thá»i cho file má»›i
                    newPage.image = URL.createObjectURL(fileInput.files[0]);
                } else {
                    // Giá»¯ nguyÃªn áº£nh cÅ©
                    newPage.image = page.image;
                }

                // Láº¥y content (chá»‰ vá»›i cÃ¡c trang cÃ³ textarea)
                if (contentInput) {
                    newPage.content = contentInput.value;
                } else {
                    newPage.content = page.content || '';
                }

                pages.push(newPage);
            });

            return pages;
        } catch (error) {
            console.error('âŒ [PAGES ERROR] Error getting pages from modal:', error);
            return window.settings?.pages || this.defaultSettings.pages || [];
        }
    }

    // Hiá»ƒn thá»‹ section chia sáº»
    showShareSection(websiteId) {
        const shareSection = document.getElementById('shareSection');
        const shareURL = document.getElementById('shareURL');

        if (shareSection && shareURL) {
        const shareableURL = window.loveLetterAPI.createShareableURL(websiteId);
            shareURL.value = shareableURL;
            shareSection.style.display = 'block';

            // Hiá»ƒn thá»‹ animation
            shareSection.style.animation = 'slideIn 0.3s ease';
        }
    }

    // Sao chÃ©p URL chia sáº»
    copyShareURL() {
        const shareURL = document.getElementById('shareURL');
        const copyButton = document.getElementById('copyButton');

        if (shareURL) {
            shareURL.select();
            shareURL.setSelectionRange(0, 99999); // For mobile devices

            try {
                navigator.clipboard.writeText(shareURL.value).then(() => {
                    copyButton.textContent = 'âœ… ÄÃ£ sao chÃ©p!';
                    this.showNotification('ğŸ“‹ ÄÃ£ sao chÃ©p link vÃ o clipboard!', 'success');
                    setTimeout(() => {
                        copyButton.textContent = 'ğŸ“‹ Sao chÃ©p link';
                    }, 2000);
                }).catch(() => {
                    // Fallback for older browsers
                    document.execCommand('copy');
                    copyButton.textContent = 'âœ… ÄÃ£ sao chÃ©p!';
                    this.showNotification('ğŸ“‹ ÄÃ£ sao chÃ©p link vÃ o clipboard!', 'success');
                    setTimeout(() => {
                        copyButton.textContent = 'ğŸ“‹ Sao chÃ©p link';
                    }, 2000);
                });
            } catch (err) {
                console.error('Copy failed:', err);
                this.showNotification('âŒ KhÃ´ng thá»ƒ sao chÃ©p link!', 'error');
            }
        }
    }

    // Hiá»ƒn thá»‹ thÃ´ng bÃ¡o
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 9999990004;
            animation: slideIn 0.3s ease;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        `;

        switch (type) {
            case 'success':
                notification.style.background = 'linear-gradient(135deg, #4caf50, #66bb6a)';
                break;
            case 'error':
                notification.style.background = 'linear-gradient(135deg, #f44336, #e57373)';
                break;
            default:
                notification.style.background = 'linear-gradient(135deg, #2196f3, #64b5f6)';
        }

        notification.textContent = message;
        document.body.appendChild(notification);

        // Tá»± Ä‘á»™ng xÃ³a sau 3 giÃ¢y
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    // PhÆ°Æ¡ng thá»©c Ä‘á»ƒ cáº­p nháº­t giÃ¡ tá»« bÃªn ngoÃ i
    updateFromSettings(newSettings) {
        this.updatePricing(newSettings);
    }

    // Hiá»ƒn thá»‹ progress notification
    showProgressNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 10005;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            background: linear-gradient(135deg, #2196f3, #64b5f6);
            display: flex;
            align-items: center;
            gap: 10px;
        `;

        notification.innerHTML = `
            <div style="
                width: 20px;
                height: 20px;
                border: 2px solid rgba(255, 255, 255, 0.3);
                border-top: 2px solid white;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            "></div>
            <span>${message}</span>
        `;

        document.body.appendChild(notification);
        return notification;
    }

    // Cáº­p nháº­t progress notification
    updateProgressNotification(notification, message) {
        if (notification) {
            const span = notification.querySelector('span');
            if (span) {
                span.textContent = message;
            }
        }
    }

    // XÃ³a progress notification
    removeProgressNotification(notification) {
        if (notification && notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }
}

// Khá»Ÿi táº¡o calculator sau khi DOM ready
let pricingCalculator;
// Khá»Ÿi táº¡o náº¿u chÆ°a cÃ³
// if (!window.pricingCalculator) window.initializePricingCalculator();
// window.loveLetterAPI = window.loveLetterAPI || {};
// window.loveLetterAPI.createShareableURL = (id) => 'https://deargift.online/?websiteId=' + id;

// window.pricingCalculator.showSuccessResult('test123', 0);
// HÃ m khá»Ÿi táº¡o pricing calculator
function initializePricingCalculator() {
    if (!pricingCalculator) {
        pricingCalculator = new PricingCalculator();
        window.pricingCalculator = pricingCalculator;
    }
}

// Export cho viá»‡c sá»­ dá»¥ng global
window.initializePricingCalculator = initializePricingCalculator;

// áº¨n settings hint sau 3 giÃ¢y
document.addEventListener('DOMContentLoaded', function() {
    const settingsHint = document.getElementById('settingsHint');
    if (settingsHint) {
        setTimeout(() => {
            settingsHint.style.display = 'none';
        }, 3000);
    }
    
    // Khá»Ÿi táº¡o WebSocket connection
    if (window.initWebSocket) {
        window.initWebSocket();
        
        // Kiá»ƒm tra vÃ  tá»± Ä‘á»™ng join láº¡i order room náº¿u cÃ³ payment Ä‘ang pending
        const currentOrderCode = localStorage.getItem('current_order_code');
        const isPaymentInProgress = localStorage.getItem('payment_in_progress') === 'true';
        
        if (currentOrderCode && isPaymentInProgress && window.socketManager) {
            
            // Äá»£i WebSocket káº¿t ná»‘i xong rá»“i má»›i join
            setTimeout(() => {
                if (window.socketManager.isSocketConnected()) {
                    window.socketManager.joinOrder(currentOrderCode);
                    
                    // ÄÄƒng kÃ½ listener cho payment status update
                    window.socketManager.on('payment_status_update', (data) => {
                        
                        if (data.status === 'PAID' && data.orderCode === currentOrderCode) {
                            
                            // Cleanup payment state
                            window.cleanupPaymentState(currentOrderCode);
                            
                            // Hiá»ƒn thá»‹ káº¿t quáº£ thÃ nh cÃ´ng
                            if (window.pricingCalculator) {
                                window.pricingCalculator.showSuccessResult(data.websiteId || 'unknown', data.amount || 0);
                            }
                        }
                    });
                } else {
                    setTimeout(() => {
                        if (window.socketManager.isSocketConnected()) {
                            window.socketManager.joinOrder(currentOrderCode);
                        }
                    }, 2000);
                }
            }, 1000);
        }
    }
});

