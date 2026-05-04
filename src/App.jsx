import React, { useState, useEffect } from 'react';
import { API } from './api';
import ChatBot from './ChatBot';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [items, setItems] = useState([]);
  const [activeView, setActiveView] = useState('dashboard');
  const [showAuth, setShowAuth] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Load session on mount
  useEffect(() => {
    const savedSession = localStorage.getItem('home_inventory_session');
    if (savedSession) {
      const user = JSON.parse(savedSession);
      setCurrentUser(user);
      applySettings(user);
    } else {
      applySettings(null);
    }
  }, []);

  // Fetch items when user changes
  useEffect(() => {
    if (currentUser) {
      API.getItems(currentUser.id).then(setItems);
    } else {
      setItems([]);
    }
  }, [currentUser]);

  const applySettings = (user) => {
    const theme = user?.theme || 'light';
    const color = user?.color || 'helios';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-color', color);
  };

  const handleLogout = (e) => {
    e.preventDefault();
    setCurrentUser(null);
    localStorage.removeItem('home_inventory_session');
    applySettings(null);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const username = e.target.authUsername.value.trim();
    const password = e.target.authPassword.value;
    
    if (!username || !password) return;

    const result = isLoginMode 
      ? await API.login(username, password)
      : await API.register(username, password);

    if (result.success) {
      setCurrentUser(result.user);
      localStorage.setItem('home_inventory_session', JSON.stringify(result.user));
      applySettings(result.user);
      setShowAuth(false);
    } else {
      alert(result.message);
    }
  };

  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      alert('Please sign in to save settings.');
      setShowAuth(true);
      return;
    }
    
    const newSettings = {
      name: e.target.settingName.value.trim(),
      age: e.target.settingAge.value,
      theme: e.target.settingTheme.value,
      color: e.target.settingColor.value
    };

    const result = await API.updateProfile(currentUser.id, newSettings);
    if (result.success) {
      setCurrentUser(result.user);
      localStorage.setItem('home_inventory_session', JSON.stringify(result.user));
      applySettings(result.user);
      alert('Settings saved successfully!');
    } else {
      alert('Failed to save settings.');
    }
  };

  const handleItemSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      alert('Please sign in to add items.');
      setShowAuth(true);
      return;
    }

    const itemData = {
      name: e.target.itemName.value,
      category: e.target.itemCategory.value,
      location: e.target.itemLocation.value,
      qty: parseInt(e.target.itemQty.value, 10),
      value: parseFloat(e.target.itemValue.value)
    };

    if (editingItem) {
      await API.updateItem(currentUser.id, editingItem.id, itemData);
    } else {
      await API.addItem(currentUser.id, itemData);
    }

    setShowItemModal(false);
    API.getItems(currentUser.id).then(setItems);
  };

  const handleDeleteItem = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      await API.deleteItem(currentUser.id, id);
      API.getItems(currentUser.id).then(setItems);
    }
  };

  const openItemModal = (item = null) => {
    if (!currentUser) {
      alert('Please sign in to manage items.');
      setShowAuth(true);
      return;
    }
    setEditingItem(item);
    setShowItemModal(true);
  };

  // Dashboard calculations
  const totalItems = items.reduce((acc, item) => acc + item.qty, 0);
  const totalValue = items.reduce((acc, item) => acc + (item.qty * item.value), 0);
  const lowStock = items.filter(item => item.qty <= 2).length;
  const recentItems = [...items].reverse().slice(0, 5);

  // Filtered items
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app-container">
      {/* Auth Modal/Overlay */}
      {showAuth && (
        <div className="auth-container">
          <div className="auth-box glass" style={{ position: 'relative' }}>
            <button className="close-btn" style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }} onClick={() => setShowAuth(false)}>
              <i className="fa-solid fa-times"></i>
            </button>
            <div className="logo justify-center mb-4">
              <i className="fa-solid fa-boxes-stacked"></i>
              <span>Inventory</span>
            </div>
            <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>{isLoginMode ? 'Sign In' : 'Create Account'}</h2>
            <form onSubmit={handleAuthSubmit}>
              <div className="form-group">
                <label>Username</label>
                <input type="text" name="authUsername" required />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" name="authPassword" required />
              </div>
              <button type="submit" className="btn-primary w-100">{isLoginMode ? 'Sign In' : 'Sign Up'}</button>
              <p className="auth-switch">
                <span>{isLoginMode ? "Don't have an account?" : "Already have an account?"}</span>
                <a href="#" onClick={(e) => { e.preventDefault(); setIsLoginMode(!isLoginMode); }}>
                  {isLoginMode ? 'Sign Up here' : 'Sign In here'}
                </a>
              </p>
            </form>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <i className="fa-solid fa-boxes-stacked"></i>
          <span>Inventory</span>
        </div>
        <nav className="nav-menu">
          <button className={`nav-item ${activeView === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveView('dashboard')}>
            <i className="fa-solid fa-chart-pie"></i> Dashboard
          </button>
          <button className={`nav-item ${activeView === 'items' ? 'active' : ''}`} onClick={() => setActiveView('items')}>
            <i className="fa-solid fa-list"></i> My Items
          </button>
          <button className={`nav-item ${activeView === 'settings' ? 'active' : ''}`} onClick={() => setActiveView('settings')}>
            <i className="fa-solid fa-gear"></i> Settings
          </button>
        </nav>
        <div style={{ marginTop: 'auto' }}>
          {currentUser ? (
            <button className="nav-item text-danger" onClick={handleLogout}>
              <i className="fa-solid fa-sign-out-alt"></i> Sign Out
            </button>
          ) : (
            <button className="nav-item" onClick={() => setShowAuth(true)}>
              <i className="fa-solid fa-sign-in-alt"></i> Sign In
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="top-header">
          <div className="search-bar">
            <i className="fa-solid fa-search"></i>
            <input 
              type="text" 
              placeholder="Search inventory..." 
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setActiveView('items'); }}
            />
          </div>
          <button className="btn-primary" onClick={() => openItemModal()}>
            <i className="fa-solid fa-plus"></i> Add Item
          </button>
        </header>

        {activeView === 'dashboard' && (
          <section className="view-section active">
            <div className="stats-grid">
              <div className="stat-card glass">
                <div className="stat-icon"><i className="fa-solid fa-box"></i></div>
                <div className="stat-details">
                  <h3>Total Items</h3>
                  <p>{totalItems}</p>
                </div>
              </div>
              <div className="stat-card glass">
                <div className="stat-icon"><i className="fa-solid fa-sack-dollar"></i></div>
                <div className="stat-details">
                  <h3>Total Value</h3>
                  <p>₹{totalValue.toFixed(2)}</p>
                </div>
              </div>
              <div className="stat-card glass">
                <div className="stat-icon"><i className="fa-solid fa-triangle-exclamation"></i></div>
                <div className="stat-details">
                  <h3>Low Stock</h3>
                  <p>{lowStock}</p>
                </div>
              </div>
            </div>
            
            <div className="recent-items glass">
              <h2>Recently Added</h2>
              <div className="table-responsive">
                <table className="inventory-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Location</th>
                      <th>Qty</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentItems.length === 0 ? (
                      <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No items found.</td></tr>
                    ) : (
                      recentItems.map(item => (
                        <tr key={item.id}>
                          <td><strong>{item.name}</strong></td>
                          <td>{item.category}</td>
                          <td>{item.location}</td>
                          <td>{item.qty}</td>
                          <td>₹{(item.value * item.qty).toFixed(2)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activeView === 'items' && (
          <section className="view-section active">
            <div className="items-header">
              <h2>Inventory List</h2>
              <div className="filters">
                <select className="glass-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                  <option value="all">All Categories</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Kitchen">Kitchen</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div className="table-responsive glass">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>Qty</th>
                    <th>Value</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.length === 0 ? (
                    <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No items found.</td></tr>
                  ) : (
                    filteredItems.map(item => (
                      <tr key={item.id}>
                        <td><strong>{item.name}</strong></td>
                        <td><span className={`badge ${item.category.toLowerCase()}`}>{item.category}</span></td>
                        <td>{item.location}</td>
                        <td>{item.qty}</td>
                        <td>₹{(item.value * item.qty).toFixed(2)}</td>
                        <td>
                          <button className="action-btn edit" onClick={() => openItemModal(item)}><i className="fa-solid fa-pen"></i></button>
                          <button className="action-btn delete" onClick={() => handleDeleteItem(item.id)}><i className="fa-solid fa-trash"></i></button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeView === 'settings' && (
          <section className="view-section active">
            <div className="items-header">
              <h2>Settings</h2>
            </div>
            <div className="glass" style={{ padding: '2rem', maxWidth: '600px' }}>
              <form onSubmit={handleSettingsSubmit}>
                <div className="form-group">
                  <label>Display Name</label>
                  <input type="text" name="settingName" placeholder="Enter your name" defaultValue={currentUser?.name || ''} />
                </div>
                <div className="form-group">
                  <label>Age</label>
                  <input type="number" name="settingAge" placeholder="Enter your age" defaultValue={currentUser?.age || ''} />
                </div>
                <div className="form-group">
                  <label>App Theme</label>
                  <select 
                    name="settingTheme" 
                    defaultValue={currentUser?.theme || 'light'}
                    onChange={(e) => document.documentElement.setAttribute('data-theme', e.target.value)}
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Primary Color</label>
                  <select 
                    name="settingColor" 
                    defaultValue={currentUser?.color || 'helios'}
                    onChange={(e) => document.documentElement.setAttribute('data-color', e.target.value)}
                  >
                    <option value="helios">Helios</option>
                    <option value="aurora">Aurora Sol</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary mt-4">Save Settings</button>
              </form>
            </div>
          </section>
        )}
      </main>

      {/* Add Item Modal */}
      {showItemModal && (
        <div className="modal-overlay">
          <div className="modal glass">
            <div className="modal-header">
              <h2>{editingItem ? 'Edit Item' : 'Add New Item'}</h2>
              <button type="button" className="close-btn" onClick={() => setShowItemModal(false)}><i className="fa-solid fa-times"></i></button>
            </div>
            <form onSubmit={handleItemSubmit}>
              <div className="form-group">
                <label>Item Name</label>
                <input type="text" name="itemName" required defaultValue={editingItem?.name || ''} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select name="itemCategory" required defaultValue={editingItem?.category || 'Electronics'}>
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Kitchen">Kitchen</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Location / Room</label>
                  <input type="text" name="itemLocation" required defaultValue={editingItem?.location || ''} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Quantity</label>
                  <input type="number" name="itemQty" min="1" required defaultValue={editingItem?.qty || 1} />
                </div>
                <div className="form-group">
                  <label>Estimated Value (₹)</label>
                  <input type="number" name="itemValue" min="0" step="0.01" required defaultValue={editingItem?.value || 0} />
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowItemModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Chat Bot */}
      <ChatBot />
    </div>
  );
}

export default App;
