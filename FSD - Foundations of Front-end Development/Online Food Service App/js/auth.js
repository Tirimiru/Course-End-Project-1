(function() {
    'use strict';
    
    console.log('🛡️ Auth Guard loading...');
    
    // Public pages that don't require login (except login page itself)
    const publicPages = ['index.html']; // Only login page is public
    
    class AuthGuard {
        constructor() {
            this.checkAuthentication();
        }
        
        checkAuthentication() {
            const currentPage = window.location.pathname.split('/').pop() || 'index.html';
            
            // Always allow access to login page
            if (currentPage === 'index.html') {
                console.log('On login page, no redirect needed');
                return;
            }
            
            // Check if user is authenticated
            const isLoggedIn = this.isAuthenticated();
            
            if (!isLoggedIn) {
                console.log('❌ Not authenticated, redirecting to login');
                this.redirectToLogin();
                return;
            }
            
            console.log('✅ Authenticated, loading page');
            this.updateUIForUser();
        }
        
        isAuthenticated() {
            // Check both sessionStorage and localStorage
            const sessionAuth = sessionStorage.getItem('loggedIn') === 'true';
            const localUser = localStorage.getItem('currentUser');
            
            if (sessionAuth && localUser) {
                return true;
            }
            
            // If sessionStorage is missing but localStorage has user, restore session
            if (localUser && !sessionAuth) {
                sessionStorage.setItem('loggedIn', 'true');
                return true;
            }
            
            return false;
        }
        
        redirectToLogin() {
            // Save the attempted URL to redirect back after login
            const currentPage = window.location.pathname.split('/').pop();
            if (currentPage !== 'index.html') {
                sessionStorage.setItem('redirectAfterLogin', currentPage);
            }
            
            // Redirect to login page
            window.location.href = 'index.html';
        }
        
        updateUIForUser() {
            // Get user data
            const userData = JSON.parse(localStorage.getItem('currentUser') || '{}');
            
            // Update navigation with user name
            const accountLink = document.querySelector('a[href="account.html"]');
            if (accountLink && userData.name) {
                accountLink.innerHTML = `<i class="fas fa-user"></i> ${userData.name.split(' ')[0]}`;
            }
            
        }
        
        logout() {
            // Clear all auth data
            sessionStorage.removeItem('loggedIn');
            sessionStorage.removeItem('redirectAfterLogin');
            localStorage.removeItem('currentUser');
            
            // Redirect to login
            window.location.href = 'index.html';
        }
    }
    
    // Initialize auth guard
    window.authGuard = new AuthGuard();
    
    // Make logout function globally available
    window.logout = function() {
        if (window.authGuard) {
            window.authGuard.logout();
        } else {
            // Fallback logout
            sessionStorage.removeItem('loggedIn');
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        }
    };
    
    console.log('✅ Auth Guard loaded');
})();