
(function() {
    'use strict';
    
    console.log('✅ config.js loading...');
    
    window.CONFIG = {
        USE_MOCK_DATA: true,
        STORAGE_KEYS: {
            CART: 'shopping_cart',
        },
        SHIPPING_COST: 12.50,
    };
    
    console.log('✅ config.js loaded');
})();