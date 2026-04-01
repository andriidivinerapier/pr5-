// controller.js - Controller component of MVC
// Handles user interactions, connects model and view

class Controller {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateUI();
        this.showInitialView();
    }

    // Bind all event listeners
    bindEvents() {
        // Navigation events
        this.view.homeLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.showHome();
        });

        this.view.coursesLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.showCourses();
        });

        this.view.profileLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.showUserDashboard();
        });

        this.view.adminLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.showAdminAccess();
        });

        this.view.loginLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.showLogin();
        });

        this.view.logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });

        // Login form events
        this.view.loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Role switcher for testing
        this.view.roleSelect.addEventListener('change', (e) => {
            this.handleRoleChange(e.target.value);
        });
    }

    // Update UI based on current state
    updateUI() {
        const authContext = this.model.getAuthContext();
        this.view.updateNavigation(authContext);
        this.view.updateRoleSwitcher(authContext.role);
    }

    // Show initial view based on authentication state
    showInitialView() {
        const authContext = this.model.getAuthContext();

        if (authContext.isAuthenticated) {
            if (authContext.role === 'admin') {
                this.showAdminAccess();
            } else {
                this.showUserDashboard();
            }
        } else {
            this.showHome();
        }
    }

    // Navigation methods
    showHome() {
        this.view.showSection('home');
    }

    showCourses() {
        // For now, redirect to user dashboard if authenticated, otherwise show login
        if (this.model.isAuthenticated()) {
            this.showUserDashboard();
        } else {
            this.showLogin();
        }
    }

    showUserDashboard() {
        if (!this.model.isAuthenticated()) {
            this.showLogin();
            return;
        }

        const user = this.model.getCurrentUser();
        const courses = this.model.getCourses();

        this.view.renderUserDashboard(user, courses);
        this.view.showSection('user-dashboard');
    }

    showAdminAccess() {
        if (!this.model.hasRole('admin')) {
            this.view.showErrorMessage('Доступ заборонено. Необхідні права адміністратора.');
            this.showLogin();
            return;
        }

        const usersCount = this.model.getUsers().length;
        const coursesCount = this.model.getCourses().length;

        this.view.renderAdminSummary(usersCount, coursesCount);
        this.view.showSection('admin-access');
    }

    showLogin() {
        this.view.clearLoginForm();
        this.view.showSection('login');
    }

    // Authentication methods
    handleLogin() {
        const username = this.view.usernameInput.value.trim();
        const password = this.view.passwordInput.value.trim();

        if (!username || !password) {
            this.view.showLoginError('Будь ласка, заповніть всі поля');
            return;
        }

        const result = this.model.login(username, password);

        if (result.success) {
            this.view.showSuccessMessage(`Вітаємо, ${result.user.name}!`);
            this.updateUI();
            this.showInitialView();
        } else {
            this.view.showLoginError(result.message);
        }
    }

    logout() {
        this.model.logout();
        this.view.showSuccessMessage('Ви вийшли з системи');
        this.updateUI();
        this.showHome();
    }

    // Role change for testing
    handleRoleChange(role) {
        this.model.setRoleForTesting(role);
        this.view.showSuccessMessage(`Роль змінено на: ${role}`);
        this.updateUI();
        this.showInitialView();
    }

    // Utility methods for external access
    getModel() {
        return this.model;
    }

    getView() {
        return this.view;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const controller = new Controller(model, view);
});
