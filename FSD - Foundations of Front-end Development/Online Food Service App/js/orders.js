(function() {
    'use strict';
    
    console.log('🔄 orders.js loading...');
    
    class OrderManager {
        constructor() {
            console.log('OrderManager constructor called');
            this.orders = [];
            this.loadOrders();
            this.renderOrders();

            window.orderManager = this;
            
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.init());
            } else {
                this.init();
            }
        }

        init() {
            console.log('OrderManager init called');
            if (window.location.pathname.includes('myorders.html')) {
                console.log('On orders page, rendering...');
                setTimeout(() => {
                    this.renderOrders();
                }, 100);
            }
        }

        loadOrders() {
            try {
                const savedOrders = localStorage.getItem('orders');
                console.log('Raw orders from localStorage:', savedOrders);
                
                if (savedOrders) {
                    this.orders = JSON.parse(savedOrders);
                    // Sort by date (newest first)
                    this.orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
                    console.log('Orders loaded:', this.orders.length);
                } else {
                    console.log('No orders found');
                    this.orders = [];
                }
            } catch (e) {
                console.error('Error loading orders:', e);
                this.orders = [];
            }
        }

        getUserOrders() {
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            console.log('Current user:', currentUser);
            
            if (!currentUser || !currentUser.username) {
                console.log('No user logged in');
                return [];
            }
            
            const userOrders = this.orders.filter(order => order.userId === currentUser.username);
            console.log(`Found ${userOrders.length} orders for user ${currentUser.username}`);
            return userOrders;
        }

            renderOrders() {
                const container = document.getElementById('orders-container');
                if (!container) return;

                // Get current user
                const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
                
                // Filter orders for current user
                const userOrders = this.orders.filter(order => 
                    order.userId === currentUser.username || order.userId === 'guest'
                );

                if (userOrders.length === 0) {
                    container.innerHTML = `
                        <div class="empty-orders">
                            <i class="fas fa-shopping-bag"></i>
                            <h2>No orders yet</h2>
                            <p>Looks like you haven't placed any orders.</p>
                            <a href="full-menu.html" class="btn">Browse Menu</a>
                        </div>
                    `;
                    return;
                }

                let html = '';
                userOrders.forEach(order => {
                    // Format date
                    let orderDate = 'Date not available';
                    if (order.orderDate) {
                        orderDate = new Date(order.orderDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                        });
                    }

                    // Get first few items for preview
                    const itemPreview = (order.items || []).slice(0, 2).map(item => 
                        `${item.quantity || 1}x ${item.name || 'Item'}`
                    ).join(', ');
                    
                    const moreItems = (order.items || []).length > 2 ? 
                        ` +${order.items.length - 2} more` : '';

                    html += `
                        <div class="order-card" onclick="window.orderManager.showOrderDetails('${order.id}')">
                            <div class="order-header">
                                <span class="order-id">${order.id || 'No ID'}</span>
                                <span class="order-date">${orderDate}</span>
                            </div>
                            
                            <div class="order-items">
                                <div class="order-item">
                                    <span>${itemPreview}${moreItems}</span>
                                </div>
                            </div>
                            
                            <div class="order-footer">
                                <span class="order-total">Total: $${(order.total || 0).toFixed(2)}</span>
                            </div>
                        </div>
                    `;
                });

                container.innerHTML = html;
            }

            showOrderDetails(id) {
                const order = this.orders.find(o => o.id === id);
                if (!order) return;

                const modal = document.getElementById('order-details-modal');
                const details = document.getElementById('order-details-content');

                // Format date
                const orderDate = order.orderDate ? 
                    new Date(order.orderDate).toLocaleString() : 'Not available';

                // Generate items list
                let itemsHtml = '';
                if (order.items && order.items.length > 0) {
                    order.items.forEach(item => {
                        itemsHtml += `
                            <div class="detail-row">
                                <span class="detail-label">${item.quantity || 1}x</span>
                                <span class="detail-value">${item.name || 'Item'}</span>
                                <span style="margin-left: auto;">$${((item.price || 0) * (item.quantity || 1)).toFixed(2)}</span>
                            </div>
                        `;
                    });
                }

                details.innerHTML = `
                    <div class="detail-section">
                        <h3>Order Information</h3>
                        <div class="detail-row">
                            <span class="detail-label">Order ID:</span>
                            <span class="detail-value">${order.id || 'N/A'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Date:</span>
                            <span class="detail-value">${orderDate}</span>
                        </div>
                    </div>

                    <div class="detail-section">
                        <h3>Items</h3>
                        ${itemsHtml || '<p>No items</p>'}
                        <div class="detail-row" style="margin-top: 1rem;">
                            <span class="detail-label">Subtotal:</span>
                            <span class="detail-value">$${(order.subtotal || 0).toFixed(2)}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Shipping:</span>
                            <span class="detail-value">$${(order.shippingCost || 5.99).toFixed(2)}</span>
                        </div>
                        <div class="detail-row" style="font-weight: bold;>
                            <span class="detail-label">Total:</span>
                            <span class="detail-value">$${(order.total || 0).toFixed(2)}</span>
                        </div>
                    </div>

                    ${order.shipping ? `
                    <div class="detail-section">
                        <h3>Shipping Address</h3>
                        <div class="detail-row">
                            <span class="detail-value">
                                ${order.shipping.fullName || 'N/A'}<br>
                                ${order.shipping.address || 'N/A'}<br>
                                ${order.shipping.city || 'N/A'}, ${order.shipping.state || 'N/A'} ${order.shipping.postcode || 'N/A'}
                            </span>
                        </div>
                    </div>
                    ` : ''}
                `;

                modal.style.display = 'block';
            }
        

        getOrderById(id) {
            return this.orders.find(order => order.id === id);
        }

        closeOrderModal() {
            const modal = document.getElementById('order-details-modal');
            if (modal) {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        }
    }

    // Create global instance
    window.orderManager = new OrderManager();

    // Global functions
    window.filterOrders = function() {
        const filter = document.getElementById('order-filter');
        if (filter && window.orderManager) {
            window.orderManager.renderOrders(filter.value);
        }
    };

    window.closeOrderModal = function() {
        if (window.orderManager) {
            window.orderManager.closeOrderModal();
        }
    };

    console.log('✅ orders.js loaded');
})();