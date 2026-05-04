const STORAGE_KEY = 'home_inventory_data';
const USERS_KEY = 'home_inventory_users';

export const API = {
    // Auth Methods
    async login(username, password) {
        return new Promise(resolve => {
            setTimeout(() => {
                const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
                const user = users.find(u => u.username === username && u.password === password);
                if (user) {
                    resolve({ success: true, user: { id: user.id, username: user.username, name: user.name, age: user.age, theme: user.theme, color: user.color } });
                } else {
                    resolve({ success: false, message: 'Invalid username or password' });
                }
            }, 300);
        });
    },

    async updateProfile(userId, profileData) {
        return new Promise(resolve => {
            setTimeout(() => {
                const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
                const index = users.findIndex(u => u.id === userId);
                if (index !== -1) {
                    users[index] = { ...users[index], ...profileData };
                    localStorage.setItem(USERS_KEY, JSON.stringify(users));
                    resolve({ success: true, user: users[index] });
                } else {
                    resolve({ success: false, message: 'User not found' });
                }
            }, 300);
        });
    },

    async register(username, password) {
        return new Promise(resolve => {
            setTimeout(() => {
                const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
                if (users.find(u => u.username === username)) {
                    resolve({ success: false, message: 'Username already exists' });
                } else {
                    const newUser = { id: Date.now().toString(), username, password, name: '', age: '', theme: 'light', color: 'blue' };
                    users.push(newUser);
                    localStorage.setItem(USERS_KEY, JSON.stringify(users));
                    resolve({ success: true, user: { id: newUser.id, username: newUser.username } });
                }
            }, 300);
        });
    },

    // Item Methods
    async getItems(userId) {
        return new Promise(resolve => {
            setTimeout(() => {
                const data = localStorage.getItem(STORAGE_KEY);
                const allItems = data ? JSON.parse(data) : [];
                resolve(allItems.filter(item => item.userId === userId));
            }, 200);
        });
    },

    async addItem(userId, item) {
        return new Promise(async resolve => {
            setTimeout(async () => {
                const data = localStorage.getItem(STORAGE_KEY);
                const allItems = data ? JSON.parse(data) : [];
                const newItem = { ...item, id: Date.now().toString(), userId };
                allItems.push(newItem);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(allItems));
                resolve(newItem);
            }, 200);
        });
    },

    async updateItem(userId, id, updatedItem) {
        return new Promise(async resolve => {
            setTimeout(async () => {
                const data = localStorage.getItem(STORAGE_KEY);
                const allItems = data ? JSON.parse(data) : [];
                const index = allItems.findIndex(i => i.id === id && i.userId === userId);
                if (index !== -1) {
                    allItems[index] = { ...allItems[index], ...updatedItem, userId };
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(allItems));
                    resolve(allItems[index]);
                } else {
                    resolve(null);
                }
            }, 200);
        });
    },

    async deleteItem(userId, id) {
        return new Promise(async resolve => {
            setTimeout(async () => {
                const data = localStorage.getItem(STORAGE_KEY);
                const allItems = data ? JSON.parse(data) : [];
                const filtered = allItems.filter(i => !(i.id === id && i.userId === userId));
                localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
                resolve(true);
            }, 200);
        });
    }
};
