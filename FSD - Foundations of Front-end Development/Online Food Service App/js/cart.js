
(function() {
    'use strict';
    
    console.log('🔄 cart.js loading...');
    
    class ShoppingCart {
        constructor() {
            console.log('🔄 Cart constructor');
            
            // Default values
            this.storageKey = 'shopping_cart';
            
            // Try to get CONFIG if available
            if (typeof window.CONFIG !== 'undefined') {
                this.storageKey = window.CONFIG.STORAGE_KEYS.CART || 'shopping_cart';
                this.shippingCost = window.CONFIG.SHIPPING_COST
            }
            
            this.items = [];
            
            // Load cart immediately
            this.loadCart();
            
            // Don't auto-initialize - wait for DOM
            console.log('✅ Cart constructor complete');
        }

        // Call this after DOM is ready
        init() {
            console.log('🔄 Cart init called');
            this.setupEventListeners();
            this.updateAllUI();
        }

        loadCart() {
            try {
                const savedCart = localStorage.getItem(this.storageKey);
                console.log('Loading cart from localStorage:', savedCart);
                
                if (savedCart) {
                    this.items = JSON.parse(savedCart);
                    // Validate and clean data
                    this.items = this.items.map(item => ({
                        id: String(item.id || 'unknown'),
                        name: item.name || 'Product',
                        price: parseFloat(item.price) || 0,
                        image: item.image || 'https://via.placeholder.com/100',
                        quantity: parseInt(item.quantity) || 1
                    })).filter(item => item.price > 0); // Remove invalid items
                } else {
                    this.items = [];
                }
                
                console.log('📦 Cart loaded:', this.items);
                console.log('📦 Item count:', this.getItemCount());
                
            } catch (e) {
                console.error('❌ Error loading cart:', e);
                this.items = [];
            }
        }

        saveCart() {
            try {
                localStorage.setItem(this.storageKey, JSON.stringify(this.items));
                console.log('💾 Cart saved to localStorage:', this.items);
                
                // Dispatch events
                document.dispatchEvent(new CustomEvent('cartUpdated', { 
                    detail: { items: this.items }
                }));
                
                return true;
            } catch (e) {
                console.error('❌ Error saving cart:', e);
                return false;
            }
        }

        saveOrder(formData) {
    try {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        
        const order = {
            id: 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
            userId: currentUser.username || 'guest',
            userName: currentUser.name || 'Guest User',
            orderDate: new Date().toISOString(),
            status: 'Processing',
            items: formData.items || [],
            shipping: formData.shipping || {},
            payment: {
                last4: formData.payment?.cardNumber?.slice(-4) || '0000',
                cardType: this.getCardType(formData.payment?.cardNumber || '')
            },
            subtotal: formData.subtotal || 0,
            shippingCost: formData.shippingCost || 5.99,
            total: formData.total || 0,
            statusHistory: [
                {
                    status: 'Processing',
                    date: new Date().toISOString(),
                    note: 'Order received and is being prepared'
                }
            ]
        };
        
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        orders.unshift(order);
        localStorage.setItem('orders', JSON.stringify(orders));
        
        console.log('Order saved successfully:', order);
        return order;
        
    } catch (e) {
        console.error('Error saving order:', e);
        return null;
    }
}

        setupEventListeners() {
            // Listen for storage changes from other tabs
            window.addEventListener('storage', (e) => {
                if (e.key === this.storageKey) {
                    console.log('Cart updated in another tab');
                    this.loadCart();
                    this.updateAllUI();
                }
            });

            // Listen for cart update events
            document.addEventListener('cartUpdated', (e) => {
                console.log('Cart updated event received', e?.detail);
                this.loadCart();
                this.updateAllUI();
            });

            // Listen for page visibility changes (when returning to tab)
            document.addEventListener('visibilitychange', () => {
                if (!document.hidden) {
                    console.log('Page became visible, reloading cart');
                    this.loadCart();
                    this.updateAllUI();
                }
            });
        }

        addItem(product) {
            console.log('➕ Adding item:', product);
            
            // Ensure product has all required fields
            const productToAdd = {
                id: String(product.id || Date.now()),
                name: product.name || 'Product',
                price: parseFloat(product.price) || 0,
                image: product.image || 'https://via.placeholder.com/100',
                quantity: 1
            };
            
            // Check if item exists (convert both to string for comparison)
            const existingItem = this.items.find(item => String(item.id) === String(productToAdd.id));
            
            if (existingItem) {
                existingItem.quantity += 1;
                console.log('Increased quantity for:', productToAdd.name);
            } else {
                this.items.push(productToAdd);
                console.log('Added new item:', productToAdd.name);
            }

            // Save and update
            this.saveCart();
            this.updateAllUI();
            this.showNotification(`${productToAdd.name} added to cart!`);
        }

        removeItem(productId) {
            const index = this.items.findIndex(item => String(item.id) === String(productId));
            if (index !== -1) {
                const itemName = this.items[index].name;
                this.items.splice(index, 1);
                this.saveCart();
                this.updateAllUI();
                this.showNotification(`${itemName} removed from cart`);
            }
        }

        updateQuantity(productId, newQuantity) {
            const item = this.items.find(item => String(item.id) === String(productId));
            if (item) {
                if (newQuantity <= 0) {
                    this.removeItem(productId);
                } else {
                    item.quantity = parseInt(newQuantity) || 1;
                    this.saveCart();
                    this.updateAllUI();
                }
            }
        }

        increaseQuantity(productId) {
            const item = this.items.find(item => String(item.id) === String(productId));
            if (item) {
                this.updateQuantity(productId, item.quantity + 1);
            }
        }

        decreaseQuantity(productId) {
            const item = this.items.find(item => String(item.id) === String(productId));
            if (item) {
                this.updateQuantity(productId, item.quantity - 1);
            }
        }

        clearCart() {
            if (this.items.length > 0 && confirm('Clear your cart?')) {
                this.items = [];
                this.saveCart();
                this.updateAllUI();
                this.showNotification('Cart cleared');
            }
        }

        getItemCount() {
            const count = this.items.reduce((total, item) => {
                const qty = parseInt(item.quantity) || 0;
                return total + qty;
            }, 0);
            console.log('Getting item count:', count);
            return count;
        }

        getSubtotal() {
            return this.items.reduce((total, item) => {
                const price = parseFloat(item.price) || 0;
                const quantity = parseInt(item.quantity) || 0;
                return total + (price * quantity);
            }, 0);
        }

        getShipping() {
            return this.items.length > 0 ? this.shippingCost : 0;
        }

        getTotal() {
            return this.getSubtotal() + this.getShipping();
        }

        updateAllUI() {
            console.log('Updating all UI');
            this.updateCartCount();
            this.updateCartSummary();
            
            // If on cart page, render cart items
            if (window.location.pathname.includes('cart.html') || 
                document.getElementById('cart-items-container')) {
                this.renderCartPage();
            }
        }

        updateCartCount() {
            const count = this.getItemCount();
            console.log('Updating cart count to:', count);
            
            // Update all elements with cart-count class
            document.querySelectorAll('.cart-count').forEach(el => {
                if (el) {
                    el.textContent = count;
                    // Also update data attribute
                    el.setAttribute('data-count', count);
                }
            });
            
            // Also update by ID
            const countEl = document.getElementById('cart-count');
            if (countEl) {
                countEl.textContent = count;
            }
        }

        updateCartSummary() {
            const subtotalEl = document.getElementById('cart-subtotal');
            const totalEl = document.getElementById('cart-total');
            const shippingEl = document.getElementById('shipping-cost');
            
            if (subtotalEl) subtotalEl.textContent = this.getSubtotal().toFixed(2);
            if (totalEl) totalEl.textContent = this.getTotal().toFixed(2);
            if (shippingEl) shippingEl.textContent = this.getShipping().toFixed(2);
        }

        renderCartPage() {
            const container = document.getElementById('cart-items-container');
            if (!container) {
                console.log('Cart container not found');
                return;
            }

            console.log('Rendering cart page with items:', this.items);

            if (this.items.length === 0) {
                container.innerHTML = `
                    <div class="empty-cart">
                        <p>Your cart is empty</p>
                        <a href="index.html" class="btn btn-primary">Start Shopping</a>
                    </div>
                `;
                return;
            }

            let html = '';
            this.items.forEach(item => {
                const price = parseFloat(item.price) || 0;
                const quantity = parseInt(item.quantity) || 0;
                const total = price * quantity;
                
                html += `
                    <div class="cart-item" data-id="${item.id}">
                        <img src="${item.image}" alt="${item.name}" class="cart-item-image"
                             onerror="this.src='https://via.placeholder.com/100'">
                        <div class="cart-item-details">
                            <h3>${item.name}</h3>
                            <p class="price">${price.toFixed(2)} each</p>
                        </div>
                        <div class="cart-item-quantity">
                            <button class="quantity-btn" onclick="window.cart.decreaseQuantity('${item.id}')" 
                                    ${quantity <= 1 ? 'disabled' : ''}>-</button>
                            <span>${quantity}</span>
                            <button class="quantity-btn" onclick="window.cart.increaseQuantity('${item.id}')">+</button>
                        </div>
                        <div class="cart-item-total">
                            ${total.toFixed(2)}
                        </div>
                        <button class="btn btn-danger" onclick="window.cart.removeItem('${item.id}')">Remove</button>
                    </div>
                `;
            });

            container.innerHTML = html;
            
            // Also update summary
            this.updateCartSummary();
            
            console.log('Cart page rendered');
        }

// Setup cart page listeners
    setupCartPageListeners() {
        // Clear cart button
        const clearBtn = document.getElementById('clear-cart');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearCart());
        }

        // Checkout button
        const checkoutBtn = document.getElementById('checkout-btn');
        const modal = document.getElementById('checkout-modal');
        const closeBtn = document.querySelector('.close');

        if (checkoutBtn && modal) {
            checkoutBtn.addEventListener('click', () => {
                if (this.items.length === 0) {
                    this.showNotification('Your cart is empty!', 'error');
                    return;
                }
                modal.style.display = 'block';
            });
        }

        if (closeBtn && modal) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }


    }

    // Add these methods to your ShoppingCart class in cart.js

// Open checkout modal
openCheckoutModal() {
    const modal = document.getElementById('checkout-modal');
    if (!modal) return;
    
    // Update modal with current totals
    this.updateModalTotals();
    
    // Pre-fill form if user is logged in
    if (window.auth && window.auth.isAuthenticated()) {
        this.prefillCheckoutForm();
    }
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevent scrolling
    
    // Setup form submission handler
    const form = document.getElementById('checkout-form');
    form.onsubmit = (e) => this.handleCheckoutSubmit(e);
}

// Close checkout modal
closeCheckoutModal() {
    const modal = document.getElementById('checkout-modal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Update modal totals
updateModalTotals() {
    document.getElementById('modal-subtotal').textContent = this.getSubtotal().toFixed(2);
    document.getElementById('modal-shipping').textContent = this.getShipping().toFixed(2);
    document.getElementById('modal-total').textContent = this.getTotal().toFixed(2);
}

// Pre-fill checkout form if user is logged in
prefillCheckoutForm() {
    if (!window.auth || !window.auth.isAuthenticated()) return;
    
    const user = window.auth.getUser();
    if (user) {
        // Try to get saved user data from localStorage
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        
        if (document.getElementById('full-name')) {
            document.getElementById('full-name').value = userData.fullName || user.name || '';
        }
        if (document.getElementById('email')) {
            document.getElementById('email').value = userData.email || user.email || '';
        }
        if (document.getElementById('phone')) {
            document.getElementById('phone').value = userData.phone || '';
        }
        if (document.getElementById('address')) {
            document.getElementById('address').value = userData.address || '';
        }
        if (document.getElementById('city')) {
            document.getElementById('city').value = userData.city || '';
        }
        if (document.getElementById('state')) {
            document.getElementById('state').value = userData.state || '';
        }
        if (document.getElementById('postcode')) {
            document.getElementById('postcode').value = userData.postcode || '';
        }
    }
}

// Handle checkout form submission
async handleCheckoutSubmit(event) {
    event.preventDefault();
    
    // Validate form
    if (!this.validateCheckoutForm()) {
        return;
    }
    
    // Get form data
    const formData = {
        shipping: {
            fullName: document.getElementById('full-name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value,
            city: document.getElementById('city').value,
            state: document.getElementById('state').value,
            postcode: document.getElementById('postcode').value
        },
        payment: {
            cardName: document.getElementById('card-name').value,
            cardNumber: document.getElementById('card-number').value.replace(/\s/g, ''),
            expiry: document.getElementById('expiry').value,
            cvv: document.getElementById('cvv').value
        },
        items: this.items,
        subtotal: this.getSubtotal(),
        shippingCost: this.getShipping(),
        total: this.getTotal()
    };
    
    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    
    // Save order
    const savedOrder = cart.saveOrder(formData);
    
    if (savedOrder) {
        // Clear cart
        cart.items = [];
        cart.saveCart();
        
        // Show success
        alert('Order placed successfully! Order ID: ' + savedOrder.id);
        
        // Redirect to orders page
        window.location.href = 'myorders.html';
    }
}

// Validate checkout form
validateCheckoutForm() {
    let isValid = true;
    const requiredFields = [
        'full-name', 'email', 'phone', 'address', 'city', 'state', 'postcode',
        'card-name', 'card-number', 'expiry', 'cvv'
    ];
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field && !field.value.trim()) {
            field.classList.add('invalid');
            isValid = false;
        } else if (field) {
            field.classList.remove('invalid');
        }
    });
    
    // Validate email format
    const email = document.getElementById('email');
    if (email && email.value && !this.isValidEmail(email.value)) {
        email.classList.add('invalid');
        isValid = false;
    }
    
    // Validate card number (simple check)
    const cardNumber = document.getElementById('card-number');
    if (cardNumber && cardNumber.value) {
        const cleaned = cardNumber.value.replace(/\s/g, '');
        if (!/^\d{16}$/.test(cleaned)) {
            cardNumber.classList.add('invalid');
            isValid = false;
        }
    }
    
    // Validate expiry (MM/YY)
    const expiry = document.getElementById('expiry');
    if (expiry && expiry.value) {
        if (!/^\d{2}\/\d{2}$/.test(expiry.value)) {
            expiry.classList.add('invalid');
            isValid = false;
        }
    }
    
    // Validate CVV
    const cvv = document.getElementById('cvv');
    if (cvv && cvv.value) {
        if (!/^\d{3}$/.test(cvv.value)) {
            cvv.classList.add('invalid');
            isValid = false;
        }
    }
    
    if (!isValid) {
        alert('Please fill in all fields correctly.');
    }
    
    return isValid;
}

// Email validation
isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Process order (simulate API call)
async processOrder(formData) {
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log('Order processed:', formData);
            
            // Generate order number
            const id = 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
            
            // Store order in localStorage for history
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            orders.push({
                ...formData,
                id: id,
                status: 'Processing'
            });
            localStorage.setItem('orders', JSON.stringify(orders));
            
            resolve({ success: true, id });
        }, 1500);
    });
}

// Get card type from number
        getCardType(cardNumber) {
            const cleaned = cardNumber.replace(/\s/g, '');
            if (cleaned.startsWith('4')) return 'Visa';
            if (cleaned.startsWith('5')) return 'MasterCard';
            if (cleaned.startsWith('3')) return 'Amex';
            if (cleaned.startsWith('6')) return 'Discover';
            return 'Card';
        }

// Show order success modal
showOrderSuccess() {
    // Close checkout modal
    this.closeCheckoutModal();
    
    // Generate and show order number
    const id = 'ORD-' + Date.now();
    document.getElementById('order-number').textContent = id;
    
    // Show success modal
    const successModal = document.getElementById('success-modal');
    if (successModal) {
        successModal.style.display = 'block';
        
        // Auto close after 5 seconds
        setTimeout(() => {
            this.closeSuccessModal();
        }, 5000);
    }
}

// Close success modal
closeSuccessModal() {
    const modal = document.getElementById('success-modal');
    if (modal) {
        modal.style.display = 'none';
        // Redirect to menu or home
        window.location.href = 'full-menu.html';
    }
}

// Add card number formatting
formatCardNumber(input) {
    let value = input.value.replace(/\s/g, '').replace(/[^\d]/g, '');
    let formatted = '';
    
    for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) {
            formatted += ' ';
        }
        formatted += value[i];
    }
    
    input.value = formatted;
}

// Format expiry date
formatExpiry(input) {
    let value = input.value.replace(/[^\d]/g, '');
    
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    
    input.value = value;
}

        showNotification(message) {
            const notification = document.createElement('div');
            notification.className = 'notification';
            notification.textContent = message;
            document.body.appendChild(notification);
            
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 3000);
        }
    }

    // Create cart instance immediately
    window.cart = new ShoppingCart();
    console.log('✅ cart.js loaded, cart instance created');
})();