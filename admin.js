// admin.js - Admin panel controller
// Handles CRUD operations for users and courses

class AdminController {
    constructor() {
        this.model = model; // Use the same model instance
        this.currentSection = 'users';
        this.editingUser = null;
        this.editingCourse = null;
        this.init();
    }

    init() {
        this.checkAccess();
        this.bindEvents();
        this.renderCurrentSection();
    }

    // Check if user has admin access
    checkAccess() {
        if (!this.model.hasRole('admin')) {
            alert('Доступ заборонено! Необхідні права адміністратора.');
            window.location.href = 'index.html';
            return;
        }
    }

    // Bind all event listeners
    bindEvents() {
        // Navigation
        document.getElementById('users-tab').addEventListener('click', (e) => {
            e.preventDefault();
            this.switchSection('users');
        });

        document.getElementById('courses-tab').addEventListener('click', (e) => {
            e.preventDefault();
            this.switchSection('courses');
        });

        document.getElementById('logout-link').addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });

        // Burger menu
        document.getElementById('burger-menu').addEventListener('click', () => {
            document.getElementById('nav-menu').classList.toggle('active');
        });

        // Users management
        document.getElementById('add-user-btn').addEventListener('click', () => {
            this.showUserModal();
        });

        document.getElementById('users-search').addEventListener('input', (e) => {
            this.filterUsers(e.target.value);
        });

        // Courses management
        document.getElementById('add-course-btn').addEventListener('click', () => {
            this.showCourseModal();
        });

        document.getElementById('courses-search').addEventListener('input', (e) => {
            this.filterCourses(e.target.value);
        });

        // Modal events
        this.bindModalEvents();
    }

    // Switch between users and courses sections
    switchSection(section) {
        this.currentSection = section;

        // Update navigation
        document.getElementById('users-tab').classList.toggle('active', section === 'users');
        document.getElementById('courses-tab').classList.toggle('active', section === 'courses');

        // Show/hide sections
        document.getElementById('users-section').classList.toggle('hidden', section !== 'users');
        document.getElementById('courses-section').classList.toggle('hidden', section !== 'courses');

        this.renderCurrentSection();
    }

    // Render current section
    renderCurrentSection() {
        if (this.currentSection === 'users') {
            this.renderUsers();
        } else {
            this.renderCourses();
        }
    }

    // Users CRUD operations
    renderUsers(users = null) {
        const usersList = users || this.model.getUsers();
        const tbody = document.getElementById('users-tbody');
        tbody.innerHTML = '';

        usersList.forEach(user => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.username}</td>
                <td>${user.role === 'admin' ? 'Адмін' : 'Користувач'}</td>
                <td>
                    <button class="btn-edit" data-id="${user.id}">Редагувати</button>
                    <button class="btn-delete" data-id="${user.id}">Видалити</button>
                </td>
            `;
            tbody.appendChild(row);
        });

        // Bind action buttons
        this.bindUserActionButtons();
    }

    bindUserActionButtons() {
        // Edit buttons
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const userId = parseInt(e.target.dataset.id);
                this.editUser(userId);
            });
        });

        // Delete buttons
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const userId = parseInt(e.target.dataset.id);
                this.deleteUser(userId);
            });
        });
    }

    showUserModal(user = null) {
        this.editingUser = user;
        const modal = document.getElementById('user-modal');
        const title = document.getElementById('user-modal-title');
        const form = document.getElementById('user-form');

        if (user) {
            title.textContent = 'Редагувати користувача';
            document.getElementById('user-name').value = user.name;
            document.getElementById('user-username').value = user.username;
            document.getElementById('user-password').value = ''; // Don't show password
            document.getElementById('user-role').value = user.role;
        } else {
            title.textContent = 'Додати користувача';
            form.reset();
        }

        modal.classList.remove('hidden');
    }

    saveUser() {
        const formData = {
            name: document.getElementById('user-name').value.trim(),
            username: document.getElementById('user-username').value.trim(),
            password: document.getElementById('user-password').value.trim(),
            role: document.getElementById('user-role').value
        };

        if (!formData.name || !formData.username || (!this.editingUser && !formData.password)) {
            alert('Будь ласка, заповніть всі обов\'язкові поля');
            return;
        }

        if (this.editingUser) {
            // Update existing user
            if (formData.password) {
                this.model.updateUser(this.editingUser.id, formData);
            } else {
                // Don't update password if empty
                const { password, ...dataWithoutPassword } = formData;
                this.model.updateUser(this.editingUser.id, dataWithoutPassword);
            }
            this.showNotification('Користувача оновлено успішно');
        } else {
            // Add new user
            this.model.addUser(formData);
            this.showNotification('Користувача додано успішно');
        }

        this.closeUserModal();
        this.renderUsers();
    }

    editUser(userId) {
        const user = this.model.getUsers().find(u => u.id === userId);
        if (user) {
            this.showUserModal(user);
        }
    }

    deleteUser(userId) {
        if (confirm('Ви впевнені, що хочете видалити цього користувача?')) {
            if (this.model.deleteUser(userId)) {
                this.showNotification('Користувача видалено успішно');
                this.renderUsers();
            } else {
                this.showNotification('Помилка при видаленні користувача', 'error');
            }
        }
    }

    filterUsers(query) {
        if (!query.trim()) {
            this.renderUsers();
            return;
        }

        const filteredUsers = this.model.searchUsers(query);
        this.renderUsers(filteredUsers);
    }

    // Courses CRUD operations
    renderCourses(courses = null) {
        const coursesList = courses || this.model.getCourses();
        const tbody = document.getElementById('courses-tbody');
        tbody.innerHTML = '';

        coursesList.forEach(course => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${course.id}</td>
                <td>${course.title}</td>
                <td>${course.description.substring(0, 50)}...</td>
                <td>${course.instructor}</td>
                <td>${course.duration}</td>
                <td>
                    <button class="btn-edit" data-id="${course.id}">Редагувати</button>
                    <button class="btn-delete" data-id="${course.id}">Видалити</button>
                </td>
            `;
            tbody.appendChild(row);
        });

        // Bind action buttons
        this.bindCourseActionButtons();
    }

    bindCourseActionButtons() {
        // Edit buttons
        document.querySelectorAll('#courses-tbody .btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const courseId = parseInt(e.target.dataset.id);
                this.editCourse(courseId);
            });
        });

        // Delete buttons
        document.querySelectorAll('#courses-tbody .btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const courseId = parseInt(e.target.dataset.id);
                this.deleteCourse(courseId);
            });
        });
    }

    showCourseModal(course = null) {
        this.editingCourse = course;
        const modal = document.getElementById('course-modal');
        const title = document.getElementById('course-modal-title');
        const form = document.getElementById('course-form');

        if (course) {
            title.textContent = 'Редагувати курс';
            document.getElementById('course-title').value = course.title;
            document.getElementById('course-description').value = course.description;
            document.getElementById('course-instructor').value = course.instructor;
            document.getElementById('course-duration').value = course.duration;
        } else {
            title.textContent = 'Додати курс';
            form.reset();
        }

        modal.classList.remove('hidden');
    }

    saveCourse() {
        const formData = {
            title: document.getElementById('course-title').value.trim(),
            description: document.getElementById('course-description').value.trim(),
            instructor: document.getElementById('course-instructor').value.trim(),
            duration: document.getElementById('course-duration').value.trim()
        };

        if (!formData.title || !formData.description || !formData.instructor || !formData.duration) {
            alert('Будь ласка, заповніть всі поля');
            return;
        }

        if (this.editingCourse) {
            this.model.updateCourse(this.editingCourse.id, formData);
            this.showNotification('Курс оновлено успішно');
        } else {
            this.model.addCourse(formData);
            this.showNotification('Курс додано успішно');
        }

        this.closeCourseModal();
        this.renderCourses();
    }

    editCourse(courseId) {
        const course = this.model.getCourses().find(c => c.id === courseId);
        if (course) {
            this.showCourseModal(course);
        }
    }

    deleteCourse(courseId) {
        if (confirm('Ви впевнені, що хочете видалити цей курс?')) {
            if (this.model.deleteCourse(courseId)) {
                this.showNotification('Курс видалено успішно');
                this.renderCourses();
            } else {
                this.showNotification('Помилка при видаленні курсу', 'error');
            }
        }
    }

    filterCourses(query) {
        if (!query.trim()) {
            this.renderCourses();
            return;
        }

        const filteredCourses = this.model.searchCourses(query);
        this.renderCourses(filteredCourses);
    }

    // Modal management
    bindModalEvents() {
        // User modal
        document.querySelector('#user-modal .modal-close').addEventListener('click', () => {
            this.closeUserModal();
        });

        document.getElementById('user-cancel-btn').addEventListener('click', () => {
            this.closeUserModal();
        });

        document.getElementById('user-save-btn').addEventListener('click', () => {
            this.saveUser();
        });

        // Course modal
        document.querySelector('#course-modal .modal-close').addEventListener('click', () => {
            this.closeCourseModal();
        });

        document.getElementById('course-cancel-btn').addEventListener('click', () => {
            this.closeCourseModal();
        });

        document.getElementById('course-save-btn').addEventListener('click', () => {
            this.saveCourse();
        });

        // Close on outside click
        document.getElementById('user-modal').addEventListener('click', (e) => {
            if (e.target.id === 'user-modal') {
                this.closeUserModal();
            }
        });

        document.getElementById('course-modal').addEventListener('click', (e) => {
            if (e.target.id === 'course-modal') {
                this.closeCourseModal();
            }
        });
    }

    closeUserModal() {
        document.getElementById('user-modal').classList.add('hidden');
        this.editingUser = null;
    }

    closeCourseModal() {
        document.getElementById('course-modal').classList.add('hidden');
        this.editingCourse = null;
    }

    // Utility methods
    logout() {
        this.model.logout();
        window.location.href = 'index.html';
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize admin controller when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AdminController();
});