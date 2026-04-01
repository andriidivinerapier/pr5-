// model.js - Model component of MVC
// Handles data management, LocalStorage operations, and business logic

class Model {
    constructor() {
        this.users = [];
        this.courses = [];
        this.currentUser = null;
        this.authContext = {
            role: 'guest', // guest, user, admin
            isAuthenticated: false
        };
        this.init();
    }

    init() {
        this.loadFromStorage();
        this.initializeDefaultData();
    }

    // Load data from LocalStorage
    loadFromStorage() {
        const users = localStorage.getItem('users');
        const courses = localStorage.getItem('courses');
        const authContext = localStorage.getItem('authContext');

        if (users) {
            this.users = JSON.parse(users);
        }
        if (courses) {
            this.courses = JSON.parse(courses);
        }
        if (authContext) {
            this.authContext = JSON.parse(authContext);
        }
    }

    // Save data to LocalStorage
    saveToStorage() {
        localStorage.setItem('users', JSON.stringify(this.users));
        localStorage.setItem('courses', JSON.stringify(this.courses));
        localStorage.setItem('authContext', JSON.stringify(this.authContext));
    }

    // Initialize default data if empty
    initializeDefaultData() {
        if (this.users.length === 0) {
            this.users = [
                { id: 1, username: 'admin', password: 'admin', role: 'admin', name: 'Адміністратор' },
                { id: 2, username: 'user', password: 'user', role: 'user', name: 'Тестовий Користувач' },
                { id: 3, username: 'user2', password: 'user2', role: 'user', name: 'Інший Користувач' }
            ];
        }

        if (this.courses.length === 0) {
            this.courses = [
                { id: 1, title: 'JavaScript Основи', description: 'Вивчення основ JavaScript', instructor: 'Іван Петренко', duration: '40 годин' },
                { id: 2, title: 'HTML та CSS', description: 'Створення веб-сторінок', instructor: 'Марія Іваненко', duration: '30 годин' },
                { id: 3, title: 'React для початківців', description: 'Фреймворк для створення UI', instructor: 'Олексій Сидоренко', duration: '50 годин' },
                { id: 4, title: 'Node.js Backend', description: 'Серверна розробка', instructor: 'Анна Коваленко', duration: '45 годин' }
            ];
        }

        this.saveToStorage();
    }

    // Authentication methods
    login(username, password) {
        const user = this.users.find(u => u.username === username && u.password === password);
        if (user) {
            this.currentUser = user;
            this.authContext.role = user.role;
            this.authContext.isAuthenticated = true;
            this.saveToStorage();
            return { success: true, user: user };
        }
        return { success: false, message: 'Невірний логін або пароль' };
    }

    logout() {
        this.currentUser = null;
        this.authContext.role = 'guest';
        this.authContext.isAuthenticated = false;
        this.saveToStorage();
    }

    // Check if user has specific role
    hasRole(role) {
        return this.authContext.role === role;
    }

    // Check if user is authenticated
    isAuthenticated() {
        return this.authContext.isAuthenticated;
    }

    // User management (Admin only)
    getUsers() {
        return this.users;
    }

    addUser(userData) {
        const newUser = {
            id: Date.now(),
            ...userData
        };
        this.users.push(newUser);
        this.saveToStorage();
        return newUser;
    }

    updateUser(id, userData) {
        const index = this.users.findIndex(u => u.id === id);
        if (index !== -1) {
            this.users[index] = { ...this.users[index], ...userData };
            this.saveToStorage();
            return this.users[index];
        }
        return null;
    }

    deleteUser(id) {
        const index = this.users.findIndex(u => u.id === id);
        if (index !== -1) {
            this.users.splice(index, 1);
            this.saveToStorage();
            return true;
        }
        return false;
    }

    // Course management
    getCourses() {
        return this.courses;
    }

    addCourse(courseData) {
        const newCourse = {
            id: Date.now(),
            ...courseData
        };
        this.courses.push(newCourse);
        this.saveToStorage();
        return newCourse;
    }

    updateCourse(id, courseData) {
        const index = this.courses.findIndex(c => c.id === id);
        if (index !== -1) {
            this.courses[index] = { ...this.courses[index], ...courseData };
            this.saveToStorage();
            return this.courses[index];
        }
        return null;
    }

    deleteCourse(id) {
        const index = this.courses.findIndex(c => c.id === id);
        if (index !== -1) {
            this.courses.splice(index, 1);
            this.saveToStorage();
            return true;
        }
        return false;
    }

    // Search and filter methods
    searchUsers(query) {
        return this.users.filter(user =>
            user.name.toLowerCase().includes(query.toLowerCase()) ||
            user.username.toLowerCase().includes(query.toLowerCase())
        );
    }

    searchCourses(query) {
        return this.courses.filter(course =>
            course.title.toLowerCase().includes(query.toLowerCase()) ||
            course.description.toLowerCase().includes(query.toLowerCase()) ||
            course.instructor.toLowerCase().includes(query.toLowerCase())
        );
    }

    // Get current user info
    getCurrentUser() {
        return this.currentUser;
    }

    // Get auth context
    getAuthContext() {
        return this.authContext;
    }

    // Set role for testing (admin function)
    setRoleForTesting(role) {
        this.authContext.role = role;
        this.authContext.isAuthenticated = role !== 'guest';
        if (role === 'guest') {
            this.currentUser = null;
        } else {
            // Set a test user based on role
            this.currentUser = this.users.find(u => u.role === role) || this.users[0];
        }
        this.saveToStorage();
    }
}

// Create global model instance
const model = new Model();
