// ===== Admin Authentication =====
let isAdminLoggedIn = false;

function initAdmin() {
    checkAdminAuth();
    if (isAdminLoggedIn) {
        setupAdminListeners();
        updateDashboard();
    }
}

function checkAdminAuth() {
    isAdminLoggedIn = sessionStorage.getItem('adminLoggedIn') === 'true';
    
    if (!isAdminLoggedIn) {
        showLoginModal();
    } else {
        document.getElementById('login-modal').classList.add('hidden');
    }
}

function showLoginModal() {
    const modal = document.getElementById('login-modal');
    modal.classList.remove('hidden');
    const form = document.getElementById('login-form');
    
    form.addEventListener('submit', handleAdminLogin);
}

function handleAdminLogin(e) {
    e.preventDefault();
    const password = document.getElementById('admin-password').value;
    
    // Simple password check (use more secure method in production)
    if (password === '1234') {
        isAdminLoggedIn = true;
        sessionStorage.setItem('adminLoggedIn', 'true');
        document.getElementById('login-modal').classList.add('hidden');
        setupAdminListeners();
        updateDashboard();
        showNotification('✅ تم تسجيل الدخول بنجاح');
    } else {
        alert('❌ كلمة المرور غير صحيحة');
        document.getElementById('admin-password').value = '';
    }
}

// ===== Admin Logout =====
document.addEventListener('DOMContentLoaded', function() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('adminLoggedIn');
            window.location.reload();
        });
    }

    // Theme toggle for admin
    const adminThemeToggle = document.getElementById('admin-theme-toggle');
    if (adminThemeToggle) {
        adminThemeToggle.addEventListener('click', toggleTheme);
    }
});

// ===== Dashboard =====
function updateDashboard() {
    document.getElementById('total-products').textContent = AppState.products.length;
    document.getElementById('total-orders').textContent = AppState.orders.length;
    document.getElementById('total-customers').textContent = AppState.customers.length;
    
    const totalSales = AppState.orders.reduce((sum, order) => sum + order.total, 0);
    document.getElementById('total-sales').textContent = `${totalSales} ر.س`;
    
    displayRecentOrders();
}

function displayRecentOrders() {
    const container = document.getElementById('recent-orders');
    const recent = AppState.orders.slice(-5).reverse();
    
    if (recent.length === 0) {
        container.innerHTML = '<div class="empty-state">لا توجد طلبات</div>';
        return;
    }

    container.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>رقم الطلب</th>
                    <th>العميل</th>
                    <th>الإجمالي</th>
                    <th>الحالة</th>
                    <th>التاريخ</th>
                </tr>
            </thead>
            <tbody>
                ${recent.map(order => `
                    <tr>
                        <td>${order.id}</td>
                        <td>${order.customer.name}</td>
                        <td>${order.total} ر.س</td>
                        <td><span class="order-status status-${order.status}">${getStatusName(order.status)}</span></td>
                        <td>${order.date}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// ===== Products Management =====
function toggleProductForm() {
    const container = document.getElementById('product-form-container');
    container.classList.toggle('hidden');
    
    if (!container.classList.contains('hidden')) {
        document.getElementById('product-form').reset();
        document.getElementById('product-form-title').textContent = 'إضافة منتج جديد';
        document.getElementById('product-submit-btn').textContent = 'إضافة';
        document.getElementById('product-form').dataset.editId = '';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const productForm = document.getElementById('product-form');
    if (productForm) {
        productForm.addEventListener('submit', handleProductSubmit);
    }
});

function handleProductSubmit(e) {
    e.preventDefault();
    
    const editId = this.dataset.editId;
    const productData = {
        id: editId ? parseInt(editId) : Date.now(),
        name: document.getElementById('product-name').value,
        description: document.getElementById('product-desc').value,
        price: parseFloat(document.getElementById('product-price').value),
        category: document.getElementById('product-category').value,
        image: document.getElementById('product-image').value,
        stock: parseInt(document.getElementById('product-stock').value)
    };

    if (editId) {
        const index = AppState.products.findIndex(p => p.id === parseInt(editId));
        AppState.products[index] = productData;
        showNotification('✅ تم تحديث المنتج');
    } else {
        AppState.products.push(productData);
        showNotification('✅ تم إضافة المنتج');
    }

    saveToLocalStorage();
    saveToGitHub();
    displayProductsTable();
    toggleProductForm();
    updateDashboard();
}

function displayProductsTable() {
    const container = document.getElementById('products-list');
    
    if (AppState.products.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-box"></i><p>لا توجد منتجات</p></div>';
        return;
    }

    container.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>الاسم</th>
                    <th>الفئة</th>
                    <th>السعر</th>
                    <th>المخزون</th>
                    <th>الإجراءات</th>
                </tr>
            </thead>
            <tbody>
                ${AppState.products.map(product => `
                    <tr>
                        <td>${product.name}</td>
                        <td>${getCategoryName(product.category)}</td>
                        <td>${product.price} ر.س</td>
                        <td>${product.stock}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn btn-edit btn-sm" onclick="editProduct(${product.id})">
                                    <i class="fas fa-edit"></i> تعديل
                                </button>
                                <button class="btn btn-delete btn-sm" onclick="deleteProduct(${product.id})">
                                    <i class="fas fa-trash"></i> حذف
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function editProduct(productId) {
    const product = AppState.products.find(p => p.id === productId);
    if (!product) return;

    document.getElementById('product-name').value = product.name;
    document.getElementById('product-desc').value = product.description;
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-category').value = product.category;
    document.getElementById('product-image').value = product.image;
    document.getElementById('product-stock').value = product.stock;
    document.getElementById('product-form-title').textContent = 'تعديل المنتج';
    document.getElementById('product-submit-btn').textContent = 'تحديث';
    document.getElementById('product-form').dataset.editId = productId;
    document.getElementById('product-form-container').classList.remove('hidden');
}

function deleteProduct(productId) {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
        AppState.products = AppState.products.filter(p => p.id !== productId);
        saveToLocalStorage();
        saveToGitHub();
        displayProductsTable();
        updateDashboard();
        showNotification('✅ تم حذف المنتج');
    }
}

// ===== Orders Management =====
function displayOrdersTable() {
    const container = document.getElementById('orders-list');
    let filtered = [...AppState.orders];

    const statusFilter = document.getElementById('order-status-filter');
    if (statusFilter && statusFilter.value) {
        filtered = filtered.filter(o => o.status === statusFilter.value);
    }

    if (filtered.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-shopping-bag"></i><p>لا توجد طلبات</p></div>';
        return;
    }

    container.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>رقم الطلب</th>
                    <th>العميل</th>
                    <th>الهاتف</th>
                    <th>الإجمالي</th>
                    <th>الحالة</th>
                    <th>التاريخ</th>
                    <th>الإجراءات</th>
                </tr>
            </thead>
            <tbody>
                ${filtered.map(order => `
                    <tr>
                        <td>${order.id}</td>
                        <td>${order.customer.name}</td>
                        <td>${order.customer.phone}</td>
                        <td>${order.total} ر.س</td>
                        <td><span class="order-status status-${order.status}">${getStatusName(order.status)}</span></td>
                        <td>${order.date}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn btn-edit btn-sm" onclick="updateOrderStatus('${order.id}')">
                                    <i class="fas fa-edit"></i> تحديث
                                </button>
                                <button class="btn btn-primary btn-sm" onclick="sendToWhatsApp('${order.id}')">
                                    <i class="fab fa-whatsapp"></i> واتس
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function filterOrders() {
    displayOrdersTable();
}

function updateOrderStatus(orderId) {
    const order = AppState.orders.find(o => o.id === orderId);
    if (!order) return;

    const statuses = ['pending', 'processing', 'completed', 'cancelled'];
    const currentIndex = statuses.indexOf(order.status);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];
    
    order.status = nextStatus;
    saveToLocalStorage();
    saveToGitHub();
    displayOrdersTable();
    updateDashboard();
    showNotification(`✅ تم تحديث حالة الطلب إلى ${getStatusName(nextStatus)}`);
}

function sendToWhatsApp(orderId) {
    const order = AppState.orders.find(o => o.id === orderId);
    if (!order) return;

    const message = encodeURIComponent(`
📦 تفاصيل طلبك
رقم الطلب: ${order.id}
الإجمالي: ${order.total} ر.س
الحالة: ${getStatusName(order.status)}

الطلب: 
${order.items.map(item => `• ${item.name} (${item.quantity})`).join('\n')}

شكراً لاختيارك Bellezza ✨
    `);

    const whatsappUrl = `https://wa.me/${order.customer.phone.replace(/\D/g, '')}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

// ===== Customers Management =====
function displayCustomersTable() {
    const container = document.getElementById('customers-list');
    
    if (AppState.customers.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-users"></i><p>لا توجد عملاء بعد</p></div>';
        return;
    }

    container.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>الاسم</th>
                    <th>البريد الإلكتروني</th>
                    <th>الهاتف</th>
                    <th>عدد الطلبات</th>
                    <th>إجمالي الإنفاق</th>
                    <th>آخر طلب</th>
                </tr>
            </thead>
            <tbody>
                ${AppState.customers.map(customer => `
                    <tr>
                        <td>${customer.name}</td>
                        <td>${customer.email}</td>
                        <td>${customer.phone}</td>
                        <td>${customer.orders}</td>
                        <td>${customer.totalSpent} ر.س</td>
                        <td>${customer.lastOrderDate}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// ===== Permissions Management =====
function displayAdminsList() {
    const container = document.getElementById('admins-list');
    
    container.innerHTML = AppState.admins.map((admin, index) => `
        <div class="crm-card" style="margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <p><strong>البريد:</strong> ${admin.email}</p>
                <p><strong>الدور:</strong> ${admin.role === 'manager' ? '👨‍💼 مدير' : '👨‍💻 مساعد مدير'}</p>
            </div>
            ${index > 0 ? `
                <button class="btn btn-danger btn-sm" onclick="removeAdmin(${index})">
                    <i class="fas fa-trash"></i> حذف
                </button>
            ` : ''}
        </div>
    `).join('');
}

document.addEventListener('DOMContentLoaded', function() {
    const adminForm = document.getElementById('admin-form');
    if (adminForm) {
        adminForm.addEventListener('submit', handleAddAdmin);
    }
});

function handleAddAdmin(e) {
    e.preventDefault();
    
    const email = document.getElementById('admin-email').value;
    const role = document.getElementById('admin-role').value;

    if (AppState.admins.some(a => a.email === email)) {
        alert('⚠️ هذا البريد موجود بالفعل');
        return;
    }

    AppState.admins.push({
        email,
        role,
        password: Math.random().toString(36).substr(2, 9)
    });

    saveToLocalStorage();
    displayAdminsList();
    this.reset();
    showNotification('✅ تم إضافة مسؤول جديد');
}

function removeAdmin(index) {
    if (confirm('هل أنت متأكد من حذف هذا المسؤول؟')) {
        AppState.admins.splice(index, 1);
        saveToLocalStorage();
        displayAdminsList();
        showNotification('✅ تم حذف المسؤول');
    }
}

// ===== Backup Management =====
function createLocalBackup() {
    const backup = {
        products: AppState.products,
        orders: AppState.orders,
        customers: AppState.customers,
        backupDate: new Date().toLocaleString('ar-EG')
    };

    const dataStr = JSON.stringify(backup, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bellezza-backup-${Date.now()}.json`;
    link.click();
    
    showNotification('✅ تم تحميل النسخة الاحتياطية');
}

function createGitHubBackup() {
    saveToGitHub();
    updateBackupHistory();
}

function restoreFromBackup() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    
    input.onchange = (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        
        reader.onload = (event) => {
            try {
                const backup = JSON.parse(event.target.result);
                
                if (confirm('هل أنت متأكد من استعادة هذه النسخة؟ سيتم استبدال جميع البيانات الحالية.')) {
                    AppState.products = backup.products || [];
                    AppState.orders = backup.orders || [];
                    AppState.customers = backup.customers || [];
                    
                    saveToLocalStorage();
                    updateDashboard();
                    displayProductsTable();
                    displayOrdersTable();
                    displayCustomersTable();
                    
                    showNotification('✅ تم استعادة البيانات بنجاح');
                }
            } catch (error) {
                alert('❌ خطأ في استعادة النسخة: ' + error.message);
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

function updateBackupHistory() {
    const container = document.getElementById('backup-history');
    const backups = JSON.parse(localStorage.getItem('bellezza_backups') || '[]');
    
    // Add current backup to history
    const newBackup = {
        date: new Date().toLocaleString('ar-EG'),
        size: JSON.stringify(AppState).length,
        type: 'GitHub'
    };
    
    backups.unshift(newBackup);
    if (backups.length > 10) backups.pop();
    
    localStorage.setItem('bellezza_backups', JSON.stringify(backups));
    
    if (backups.length === 0) {
        container.innerHTML = '<div class="empty-state">لا توجد نسخ احتياطية</div>';
        return;
    }

    container.innerHTML = backups.map((backup, index) => `
        <div class="backup-item" style="padding: 10px; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between;">
            <div>
                <p><strong>التاريخ:</strong> ${backup.date}</p>
                <p><strong>النوع:</strong> ${backup.type}</p>
                <p><strong>الحجم:</strong> ${(backup.size / 1024).toFixed(2)} KB</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="downloadBackup(${index})">
                <i class="fas fa-download"></i> تحميل
            </button>
        </div>
    `).join('');
}

function downloadBackup(index) {
    const backups = JSON.parse(localStorage.getItem('bellezza_backups') || '[]');
    if (!backups[index]) return;
    
    // In a real scenario, you'd need to fetch the actual backup from GitHub
    showNotification('⏳ جاري تحضير النسخة...');
}

// ===== Setup Admin Listeners =====
function setupAdminListeners() {
    // Populate initial tables
    displayProductsTable();
    displayOrdersTable();
    displayCustomersTable();
    displayAdminsList();
    updateBackupHistory();

    // Tab switching
    window.switchTab = function(tabName) {
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');

        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        event.target.closest('.menu-item').classList.add('active');

        // Refresh data on tab switch
        if (tabName === 'dashboard') updateDashboard();
        if (tabName === 'products') displayProductsTable();
        if (tabName === 'orders') displayOrdersTable();
        if (tabName === 'customers') displayCustomersTable();
    };
}

// Initialize admin on page load
document.addEventListener('DOMContentLoaded', initAdmin);