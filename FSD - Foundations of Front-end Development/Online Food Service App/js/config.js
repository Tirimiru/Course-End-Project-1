
(function() {
    'use strict';
    
    console.log('✅ config.js loading...');
    
    window.CONFIG = {
        USE_MOCK_DATA: true,
        STORAGE_KEYS: {
            CART: 'shopping_cart',
        },
    };
    
    console.log('✅ config.js loaded');
})();