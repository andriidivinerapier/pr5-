// view.js - View component of MVC
// Handles all rendering and UI updates

class View {
    constructor() {
        this.init();
    }

    init() {
        // Cache DOM elements
        this.navMenu = document.getElementById('nav-menu');
        this.burgerMenu = document.getElementById('burger-menu');

        // Sections
        this.loginSection = document.getElementById('login-section');
        this.userDashboard = document.getElementById('user-dashboard');
        this.adminAccess = document.getElementById('admin-access');
        this.homeSection = document.getElementById('home-section');

        // Navigation links
        this.homeLink = document.getElementById('home-link');
        this.coursesLink = document.getElementById('courses-link');
        this.profileLink = document.getElementById('profile-link');
        this.adminLink = document.getElementById('admin-link');
        this.loginLink = document.getElementById('login-link');
        this.logoutLink = document.getElementById('logout-link');

        // Login form
        this.loginForm = document.getElementById('login-form');
        this.usernameInput = document.getElementById('username');
        this.passwordInput = document.getElementById('password');
        this.loginError = document.getElementById('login-error');

        // User dashboard
        this.userName = document.getElementById('user-name');
        this.userRole = document.getElementById('user-role');
        this.coursesContainer = document.getElementById('courses-container');

        // Admin summary
        this.usersCount = document.getElementById('users-count');
        this.coursesCount = document.getElementById('courses-count');

        // Role switcher
        this.roleSelect = document.getElementById('role-select');

        this.setupBurgerMenu();
    }

    // Setup burger menu functionality
    setupBurgerMenu() {
        this.burgerMenu.addEventListener('click', () => {
            this.navMenu.classList.toggle('active');
        });
    }

    // Show specific section and hide others
    showSection(sectionName) {
        // Hide all sections
        this.loginSection.classList.add('hidden');
        this.userDashboard.classList.add('hidden');
        this.adminAccess.classList.add('hidden');
        this.homeSection.classList.add('hidden');

        // Show requested section
        switch(sectionName) {
            case 'login':
                this.loginSection.classList.remove('hidden');
                break;
            case 'user-dashboard':
                this.userDashboard.classList.remove('hidden');
                break;
            case 'admin-access':
                this.adminAccess.classList.remove('hidden');
                break;
            case 'home':
            default:
                this.homeSection.classList.remove('hidden');
                break;
        }
    }

    // Update navigation based on user role
    updateNavigation(authContext) {
        const { role, isAuthenticated } = authContext;

        // Reset all nav items
        this.profileLink.classList.add('user-only');
        this.adminLink.classList.add('admin-only');
        this.loginLink.classList.remove('hidden');
        this.logoutLink.classList.add('hidden');

        if (isAuthenticated) {
            this.loginLink.classList.add('hidden');
            this.logoutLink.classList.remove('hidden');

            if (role === 'user' || role === 'admin') {
                this.profileLink.classList.remove('user-only');
            }

            if (role === 'admin') {
                this.adminLink.classList.remove('admin-only');
            }
        }
    }

    // Render user dashboard
    renderUserDashboard(user, courses) {
        this.userName.textContent = user.name;
        this.userRole.textContent = user.role === 'admin' ? 'Адміністратор' : 'Користувач';

        this.renderCoursesList(courses);
    }

    // Render courses list
    renderCoursesList(courses) {
        this.coursesContainer.innerHTML = '';

        if (courses.length === 0) {
            this.coursesContainer.innerHTML = '<p>Немає доступних курсів.</p>';
            return;
        }

        const coursesList = document.createElement('div');
        coursesList.className = 'courses-grid';

        courses.forEach(course => {
            const courseCard = document.createElement('div');
            courseCard.className = 'course-card';
            courseCard.innerHTML = `
                <h4>${course.title}</h4>
                <p>${course.description}</p>
                <p><strong>Викладач:</strong> ${course.instructor}</p>
                <p><strong>Тривалість:</strong> ${course.duration}</p>
            `;
            coursesList.appendChild(courseCard);
        });

        this.coursesContainer.appendChild(coursesList);
    }

    // Render admin summary
    renderAdminSummary(usersCount, coursesCount) {
        this.usersCount.textContent = usersCount;
        this.coursesCount.textContent = coursesCount;
    }

    // Show login error
    showLoginError(message) {
        this.loginError.textContent = message;
        this.loginError.style.display = 'block';
    }

    // Hide login error
    hideLoginError() {
        this.loginError.style.display = 'none';
    }

    // Clear login form
    clearLoginForm() {
        this.usernameInput.value = '';
        this.passwordInput.value = '';
        this.hideLoginError();
    }

    // Update role switcher
    updateRoleSwitcher(currentRole) {
        this.roleSelect.value = currentRole;
    }

    // Show modal dialog
    showModal(title, content, onConfirm = null, onCancel = null) {
        // Remove existing modal
        const existingModal = document.querySelector('.modal');
        if (existingModal) {
            existingModal.remove();
        }

        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <span class="modal-close">&times;</span>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer">
                    ${onConfirm ? '<button class="btn-confirm">Підтвердити</button>' : ''}
                    <button class="btn-cancel">Скасувати</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Event listeners
        const closeBtn = modal.querySelector('.modal-close');
        const cancelBtn = modal.querySelector('.btn-cancel');
        const confirmBtn = modal.querySelector('.btn-confirm');

        const closeModal = () => {
            modal.remove();
        };

        closeBtn.addEventListener('click', closeModal);
        cancelBtn.addEventListener('click', () => {
            if (onCancel) onCancel();
            closeModal();
        });

        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                if (onConfirm) onConfirm();
                closeModal();
            });
        }

        // Close on outside click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    }

    // Show success message
    showSuccessMessage(message) {
        this.showNotification(message, 'success');
    }

    // Show error message
    showErrorMessage(message) {
        this.showNotification(message, 'error');
    }

    // Show notification
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Create global view instance
const view = new View();
