
(function() {
    'use strict';
    
    console.log('🔄 main.js loading...');
    
    function initialize() {
        console.log('Initializing page...');
        
        // Check if cart exists
        if (typeof window.cart === 'undefined') {
            console.error('❌ Cart not found!');
            return;
        }
        
        // Initialise cart (set up listeners and update UI)
        window.cart.init();
        
        // Double-check cart count after a short delay
        setTimeout(() => {
            console.log('Verifying cart count...');
            window.cart.updateAllUI();
        }, 100);
        
        // Initialise products on index page
        if (document.getElementById('products-container')) {
            console.log('Loading products...');
            if (typeof window.productManager !== 'undefined') {
                window.productManager.init();
            } else {
                console.log('⏳ Waiting for productManager...');
                const checkProducts = setInterval(() => {
                    if (window.productManager) {
                        clearInterval(checkProducts);
                        window.productManager.init();
                    }
                }, 100);
            }
        }
    }

    // Start initialisation when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }
    
    // Also run when page becomes visible (for tab switching)
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && window.cart) {
            console.log('Page became visible, reloading cart');
            window.cart.loadCart();
            window.cart.updateAllUI();
        }
    });
    
    console.log('✅ main.js loaded');
})();

document.addEventListener('DOMContentLoaded', function() {
        // Checkout button click handler
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', function() {
                if (cart.items.length === 0) {
                    alert('Your cart is empty!');
                    return;
                }
                cart.openCheckoutModal();
            });
        }
        
        // Close modal when clicking outside
        window.addEventListener('click', function(event) {
            const checkoutModal = document.getElementById('checkout-modal');
            const successModal = document.getElementById('success-modal');
            
            if (event.target === checkoutModal) {
                cart.closeCheckoutModal();
            }
            if (event.target === successModal) {
                cart.closeSuccessModal();
            }
        });
        
        // Card number formatting
        const cardNumber = document.getElementById('card-number');
        if (cardNumber) {
            cardNumber.addEventListener('input', function() {
                cart.formatCardNumber(this);
            });
        }
        
        // Expiry formatting
        const expiry = document.getElementById('expiry');
        if (expiry) {
            expiry.addEventListener('input', function() {
                cart.formatExpiry(this);
            });
        }
    });
    
    // Global functions for modal controls
    function closeCheckoutModal() {
        if (cart) cart.closeCheckoutModal();
    }
    
    function closeSuccessModal() {
        if (cart) cart.closeSuccessModal();
    }