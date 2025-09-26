/* =======================
   DRACOSTORE APP.JS - VERSIÓN COMPLETA
   JavaScript principal para tienda de mascotas
   Versión: 2.0 - 2025
======================= */

// =======================
// DATOS INICIALES
// =======================
let products = JSON.parse(localStorage.getItem("products")) || [
  {
    id: 1,
    title: "Comida premium para perros",
    price: 35000,
    category: "Alimento",
    img: "images/product1.png",
    description: "Alimento balanceado de alta calidad para perros adultos"
  },
  {
    id: 2,
    title: "Juguete interactivo para gatos",
    price: 18000,
    category: "Juguetes",
    img: "images/product2.png",
    description: "Juguete estimulante para mantener activo a tu gato"
  },
  {
    id: 3,
    title: "Cama ortopédica para mascotas",
    price: 75000,
    category: "Accesorios",
    img: "images/product3.png",
    description: "Cama cómoda y ergonómica para el descanso óptimo"
  },
  {
    id: 4,
    title: "Arena sanitaria para gatos",
    price: 22000,
    category: "Higiene",
    img: "images/product4.png",
    description: "Arena aglutinante de alta absorción con control de olores"
  },
  {
    id: 5,
    title: "Collar antipulgas natural",
    price: 28000,
    category: "Salud",
    img: "images/product5.png",
    description: "Protección natural contra pulgas y garrapatas"
  }
];

let services = JSON.parse(localStorage.getItem("services")) || [
  { 
    name: "Veterinaria 24h", 
    contact: "3001234567", 
    notes: "Cra 45 #10-12, Pasto",
    type: "Salud"
  },
  { 
    name: "Peluquería canina", 
    contact: "3109876543", 
    notes: "Calle 12 #34-56, Centro",
    type: "Estética"
  },
  { 
    name: "Hotel para mascotas", 
    contact: "3157894561", 
    notes: "Av. Panamericana #25-30",
    type: "Hospedaje"
  }
];

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let storeName = localStorage.getItem("storeName") || "DracoStore";

// =======================
// FUNCIONES DE RENDERIZADO
// =======================
function renderProducts() {
  const grid = document.getElementById("products-grid");
  if (!grid) return;
  
  grid.innerHTML = "";
  
  if (products.length === 0) {
    grid.innerHTML = `
      <div style="text-align: center; padding: 3rem; grid-column: 1/-1;">
        <h3>📦 No hay productos disponibles</h3>
        <p class="muted">Los productos aparecerán aquí cuando sean agregados</p>
      </div>
    `;
    return;
  }
  
  products.forEach((p) => {
    const card = document.createElement("div");
    card.className = "product-card fade-in";
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}" onerror="this.src='images/equipo.png'">
      <h3>${p.title}</h3>
      <p class="price">$${p.price.toLocaleString()}</p>
      <small class="muted">${p.category}</small>
      ${p.description ? `<p class="product-description">${p.description}</p>` : ''}
      <button class="btn" onclick="addToCart(${p.id})">🛒 Agregar al carrito</button>
      <div class="admin-controls" style="margin-top: 0.5rem;">
        <button class="link-like admin-only" onclick="editProduct(${p.id})" style="display: none;">✏️ Editar</button>
        <button class="link-like admin-only" onclick="deleteProduct(${p.id})" style="display: none; margin-left: 0.5rem;">🗑️ Eliminar</button>
      </div>
    `;
    grid.appendChild(card);
  });
  
  // Aplicar visibilidad de elementos admin
  if (typeof adminMode !== 'undefined' && adminMode) {
    document.querySelectorAll('.admin-only').forEach(el => {
      el.style.display = 'inline-block';
    });
  }
}

function renderServices() {
  const list = document.getElementById("services-list");
  if (!list) return;
  
  list.innerHTML = "";
  
  services.forEach((s, idx) => {
    const div = document.createElement("div");
    div.className = "service-card fade-in";
    
    // Determinar icono según el tipo
    let icon = "🏪";
    const type = s.type ? s.type.toLowerCase() : "";
    if (type.includes("veterinar")) icon = "🏥";
    else if (type.includes("peluquer") || type.includes("estét")) icon = "✂️";
    else if (type.includes("hotel") || type.includes("guarde")) icon = "🏨";
    else if (type.includes("entrenam")) icon = "🎯";
    else if (type.includes("transport")) icon = "🚗";
    else if (type.includes("fotograf")) icon = "📸";
    
    div.innerHTML = `
      <div style="display: flex; align-items: flex-start; gap: 1rem;">
        <div style="font-size: 2rem;">${icon}</div>
        <div style="flex: 1;">
          <strong style="display: block; margin-bottom: 0.5rem;">${s.name}</strong>
          <div class="service-type" style="color: var(--accent); font-size: 0.9rem; margin-bottom: 0.5rem;">${s.type || 'Servicio'}</div>
          <div class="service-contact" style="margin-bottom: 0.3rem;">📱 ${s.contact}</div>
          <div class="service-location" style="color: var(--muted);">📍 ${s.notes}</div>
          <button class="link-like admin-only" onclick="deleteService(${idx})" style="display: none; margin-top: 1rem; color: #e74c3c;">🗑️ Eliminar servicio</button>
        </div>
      </div>
    `;
    list.appendChild(div);
  });
  
  // Aplicar visibilidad de elementos admin
  if (typeof adminMode !== 'undefined' && adminMode) {
    document.querySelectorAll('.admin-only').forEach(el => {
      el.style.display = 'inline-block';
    });
  }
}

function renderCart() {
  const btn = document.getElementById("toggle-cart");
  if (!btn) return;
  btn.textContent = `Carrito (${cart.length})`;
  updateCartPopup();
}

function renderStoreName() {
  const brandElements = document.querySelectorAll(".brand div div:first-child");
  brandElements.forEach(element => {
    if (element) {
      element.textContent = storeName;
    }
  });
  
  // También actualizar el título de la página si no es una página específica
  const title = document.querySelector("title");
  if (title && !title.textContent.includes("Blog") && !title.textContent.includes("Contacto")) {
    title.textContent = title.textContent.replace(/DracoStore|PetStore/, storeName);
  }
}

// =======================
// GESTIÓN DEL CARRITO
// =======================
function addToCart(id) {
  const product = products.find((p) => p.id === id);
  if (product) {
    cart.push({...product, cartId: Date.now()});
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
    showNotification(`${product.title} agregado al carrito`, 'success');
    updateCartPopup();
  }
}

function removeFromCart(cartId) {
  const index = cart.findIndex(item => item.cartId === cartId);
  if (index > -1) {
    const removedItem = cart[index];
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
    renderCartModal();
    showNotification(`${removedItem.title} eliminado del carrito`, 'info');
  }
}

function clearCart() {
  if (confirm("¿Estás seguro de que quieres vaciar el carrito?")) {
    cart = [];
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
    renderCartModal();
    showNotification("Carrito vaciado", 'info');
  }
}

// =======================
// MODAL DEL CARRITO
// =======================
let cartOpen = false;

function toggleCart() {
  cartOpen = !cartOpen;
  const modal = document.getElementById('cart-modal');
  if (cartOpen) {
    renderCartModal();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  } else {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
  }
}

function renderCartModal() {
  const cartItems = document.getElementById('cart-items');
  const cartTotal = document.getElementById('cart-total');
  const checkoutSection = document.getElementById('checkout-section');
  
  if (!cartItems || !cartTotal) return;
  
  cartItems.innerHTML = '';
  let total = 0;
  
  if (cart.length === 0) {
    cartItems.innerHTML = '<div class="empty-cart">Tu carrito está vacío</div>';
    checkoutSection.style.display = 'none';
    cartTotal.textContent = '$0';
    return;
  }
  
  cart.forEach((item) => {
    total += item.price;
    const itemDiv = document.createElement('div');
    itemDiv.className = 'cart-item';
    itemDiv.innerHTML = `
      <img src="${item.img}" alt="${item.title}" onerror="this.src='images/equipo.png'">
      <div class="cart-item-details">
        <div class="cart-item-title">${item.title}</div>
        <div class="cart-item-price">$${item.price.toLocaleString()}</div>
      </div>
      <button class="remove-item" onclick="removeFromCart('${item.cartId}')" title="Eliminar producto">×</button>
    `;
    cartItems.appendChild(itemDiv);
  });
  
  cartTotal.textContent = `$${total.toLocaleString()}`;
  checkoutSection.style.display = 'block';
}

function processCheckout() {
  const email = document.getElementById('customer-email').value;
  const phone = document.getElementById('customer-phone').value;
  const receipt = document.getElementById('payment-receipt').files[0];
  
  if (!email.trim()) {
    showNotification('Por favor ingresa tu correo electrónico', 'error');
    return;
  }
  
  if (!phone.trim()) {
    showNotification('Por favor ingresa tu número de teléfono', 'error');
    return;
  }
  
  if (!receipt) {
    showNotification('Por favor adjunta el comprobante de pago', 'error');
    return;
  }
  
  // Crear resumen del pedido
  const orderSummary = cart.map(item => `• ${item.title} - $${item.price.toLocaleString()}`).join('\n');
  const totalAmount = cart.reduce((sum, item) => sum + item.price, 0);
  
  showNotification(`¡Pedido confirmado! 🎉

Resumen del pedido:
${orderSummary}

Total: $${totalAmount.toLocaleString()}
Email: ${email}
Teléfono: ${phone}

Te contactaremos pronto para confirmar la entrega.`, 'success');
  
  // Limpiar carrito y formulario
  cart = [];
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
  toggleCart();
  
  // Resetear formulario
  document.getElementById('customer-email').value = '';
  document.getElementById('customer-phone').value = '';
  document.getElementById('payment-receipt').value = '';
}

// =======================
// CRUD PRODUCTOS
// =======================
function saveEdit() {
  const title = document.getElementById("admin-prod-title").value.trim();
  const price = parseFloat(document.getElementById("admin-prod-price").value);
  const cat = document.getElementById("admin-prod-cat").value.trim();
  const img = document.getElementById("admin-prod-img").value.trim();
  const desc = document.getElementById("admin-prod-desc")?.value.trim() || "";

  if (!title || !price || price <= 0 || !cat || !img) {
    showNotification("Por favor completa todos los campos obligatorios", 'error');
    return;
  }

  const newProd = {
    id: Date.now(),
    title,
    price,
    category: cat,
    img,
    description: desc
  };

  products.push(newProd);
  localStorage.setItem("products", JSON.stringify(products));
  renderProducts();
  clearProductForm();
  showNotification("Producto agregado exitosamente", 'success');
}

function editProduct(id) {
  const p = products.find((p) => p.id === id);
  if (!p) return;

  document.getElementById("admin-prod-title").value = p.title;
  document.getElementById("admin-prod-price").value = p.price;
  document.getElementById("admin-prod-cat").value = p.category;
  document.getElementById("admin-prod-img").value = p.img;
  if (document.getElementById("admin-prod-desc")) {
    document.getElementById("admin-prod-desc").value = p.description || "";
  }

  // Eliminar el producto viejo
  products = products.filter((x) => x.id !== id);
  localStorage.setItem("products", JSON.stringify(products));
  renderProducts();
  
  // Scroll al panel de administración
  document.getElementById("admin-panel")?.scrollIntoView({ behavior: 'smooth' });
  showNotification("Producto cargado para edición", 'info');
}

function deleteProduct(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  
  if (!confirm(`¿Estás seguro de que quieres eliminar "${product.title}"?`)) return;
  
  products = products.filter((p) => p.id !== id);
  localStorage.setItem("products", JSON.stringify(products));
  renderProducts();
  showNotification("Producto eliminado", 'info');
}

function clearProductForm() {
  document.getElementById("admin-prod-title").value = "";
  document.getElementById("admin-prod-price").value = "";
  document.getElementById("admin-prod-cat").value = "";
  document.getElementById("admin-prod-img").value = "";
  if (document.getElementById("admin-prod-desc")) {
    document.getElementById("admin-prod-desc").value = "";
  }
}

// =======================
// CRUD SERVICIOS
// =======================
function saveService() {
  const name = document.getElementById("svc-name").value.trim();
  const contact = document.getElementById("svc-contact").value.trim();
  const notes = document.getElementById("svc-notes").value.trim();
  const type = document.getElementById("svc-type")?.value.trim() || "Servicio";

  if (!name || !contact) {
    showNotification("Nombre y contacto son obligatorios", 'error');
    return;
  }

  services.push({ name, contact, notes, type });
  localStorage.setItem("services", JSON.stringify(services));
  renderServices();

  // Limpiar formulario
  document.getElementById("svc-name").value = "";
  document.getElementById("svc-contact").value = "";
  document.getElementById("svc-notes").value = "";
  if (document.getElementById("svc-type")) {
    document.getElementById("svc-type").value = "";
  }
  
  showNotification("Servicio agregado exitosamente", 'success');
}

function deleteService(idx) {
  const service = services[idx];
  if (!service) return;
  
  if (!confirm(`¿Estás seguro de que quieres eliminar "${service.name}"?`)) return;
  
  services.splice(idx, 1);
  localStorage.setItem("services", JSON.stringify(services));
  renderServices();
  showNotification("Servicio eliminado", 'info');
}

// =======================
// GESTIÓN DE TIENDA
// =======================
function enableStoreRename() {
  const newName = prompt("Nuevo nombre para la tienda:", storeName);
  if (newName && newName.trim()) {
    storeName = newName.trim();
    localStorage.setItem("storeName", storeName);
    renderStoreName();
    showNotification(`Tienda renombrada a "${storeName}"`, 'success');
  }
}

// =======================
// MODO ADMINISTRADOR
// =======================
let adminMode = localStorage.getItem('adminMode') === 'true' || false;

// Escuchar combinación Alt+A
document.addEventListener('keydown', function(e) {
  if (e.altKey && e.key === 'a') {
    e.preventDefault();
    adminMode = !adminMode;
    localStorage.setItem('adminMode', adminMode.toString());
    toggleAdminElements();
    
    const message = adminMode ? 
      '🔧 Modo Administrador ACTIVADO\nAhora puedes editar productos y servicios' : 
      '👤 Modo Administrador DESACTIVADO';
    showNotification(message, adminMode ? 'success' : 'info');
  }
});

function toggleAdminElements() {
  const adminElements = document.querySelectorAll('.admin-only');
  const adminPanel = document.getElementById('admin-panel');
  
  adminElements.forEach(element => {
    element.style.display = adminMode ? 'inline-block' : 'none';
  });
  
  if (adminPanel) {
    adminPanel.style.display = adminMode ? 'block' : 'none';
  }
}

// =======================
// SISTEMA DE NOTIFICACIONES
// =======================
function showNotification(message, type = 'info') {
  // Remover notificaciones existentes
  const existingNotifications = document.querySelectorAll('.notification');
  existingNotifications.forEach(n => n.remove());
  
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  
  // Iconos según el tipo
  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
    warning: '⚠️'
  };
  
  notification.innerHTML = `
    <div class="notification-content">
      <span class="notification-icon">${icons[type] || icons.info}</span>
      <div class="notification-text">${message.replace(/\n/g, '<br>')}</div>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Mostrar notificación
  setTimeout(() => {
    notification.classList.add('show');
  }, 10);
  
  // Auto-ocultar después de 5 segundos (o 8 para mensajes largos)
  const hideDelay = message.length > 100 ? 8000 : 5000;
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, hideDelay);
}

// =======================
// POPUP FLOTANTE DEL CARRITO
// =======================
function updateCartPopup() {
  let popup = document.getElementById('floating-cart-popup');
  
  // Crear popup si no existe
  if (!popup) {
    popup = document.createElement('div');
    popup.id = 'floating-cart-popup';
    popup.className = 'floating-cart-popup';
    popup.onclick = toggleCart;
    document.body.appendChild(popup);
  }
  
  const count = cart.length;
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  
  if (count > 0) {
    popup.innerHTML = `
      <div class="popup-icon">🛒</div>
      <div class="popup-info">
        <div class="popup-count">${count} productos</div>
        <div class="popup-total">$${total.toLocaleString()}</div>
      </div>
    `;
    popup.style.display = 'flex';
  } else {
    popup.style.display = 'none';
  }
}

// =======================
// BÚSQUEDA DE PRODUCTOS
// =======================
function searchProducts(query) {
  if (!query.trim()) {
    renderProducts();
    return;
  }
  
  const filtered = products.filter(p => 
    p.title.toLowerCase().includes(query.toLowerCase()) ||
    p.category.toLowerCase().includes(query.toLowerCase()) ||
    (p.description && p.description.toLowerCase().includes(query.toLowerCase()))
  );
  
  renderFilteredProducts(filtered);
}

function renderFilteredProducts(filteredProducts) {
  const grid = document.getElementById("products-grid");
  if (!grid) return;
  
  grid.innerHTML = "";
  
  if (filteredProducts.length === 0) {
    grid.innerHTML = '<div class="no-results">No se encontraron productos que coincidan con tu búsqueda.</div>';
    return;
  }
  
  filteredProducts.forEach((p) => {
    const card = document.createElement("div");
    card.className = "product-card fade-in";
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}" onerror="this.src='images/equipo.png'">
      <h3>${p.title}</h3>
      <p class="price">${p.price.toLocaleString()}</p>
      <small class="muted">${p.category}</small>
      <p class="product-description">${p.description || ''}</p>
      <button class="btn" onclick="addToCart(${p.id})">Agregar al carrito</button>
      <button class="link-like admin-only" onclick="editProduct(${p.id})" style="display: ${adminMode ? 'inline-block' : 'none'};">✏️ Editar</button>
      <button class="link-like admin-only" onclick="deleteProduct(${p.id})" style="display: ${adminMode ? 'inline-block' : 'none'};">🗑️ Eliminar</button>
    `;
    grid.appendChild(card);
  });
}

// =======================
// CREAR MODAL DEL CARRITO
// =======================
function createCartModal() {
  if (document.getElementById('cart-modal')) return;
  
  const modalHTML = `
    <div id="cart-modal" class="cart-modal">
      <div class="cart-content">
        <div class="cart-header">
          <h2>🛒 Carrito de Compras</h2>
          <button class="cart-close" onclick="toggleCart()" title="Cerrar carrito">×</button>
        </div>
        
        <div id="cart-items"></div>
        
        <div class="cart-actions" style="margin: 1rem 0; text-align: center;">
          <button class="link-like" onclick="clearCart()" style="color: #e74c3c;">🗑️ Vaciar carrito</button>
        </div>
        
        <div class="cart-total">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <h3>Total:</h3>
            <span id="cart-total" class="total-price">$0</span>
          </div>
        </div>
        
        <div id="checkout-section" style="display: none;">
          <hr style="margin: 1.5rem 0;">
          <h3>💳 Información de Pago</h3>
          
          <div class="payment-info">
            <p><strong>Pagar con Nequi a:</strong></p>
            <div class="nequi-number">315 854 7707</div>
            <p class="muted">Envía el monto exacto mostrado arriba</p>
          </div>
          
          <div class="form-group">
            <label for="customer-email">📧 Email para factura:</label>
            <input type="email" id="customer-email" class="input" placeholder="tu@email.com" required>
          </div>
          
          <div class="form-group">
            <label for="customer-phone">📱 Teléfono de contacto:</label>
            <input type="tel" id="customer-phone" class="input" placeholder="+57 300 000 0000" required>
          </div>
          
          <div class="form-group">
            <label for="payment-receipt">📄 Subir comprobante de pago:</label>
            <input type="file" id="payment-receipt" class="input" accept="image/*,.pdf" required>
            <small class="muted">Formatos aceptados: JPG, PNG, PDF</small>
          </div>
          
          <button class="btn checkout-btn" onclick="processCheckout()">
            ✅ Completar Compra
          </button>
        </div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// =======================
// INICIALIZACIÓN
// =======================
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderServices();
  renderCart();
  renderStoreName();
  
  // Activar modo admin si estaba activado
  if (adminMode) {
    toggleAdminElements();
  }
  
  // Crear modal del carrito
  createCartModal();
  
  // Configurar botón del carrito
  const cartBtn = document.getElementById('toggle-cart');
  if (cartBtn) {
    cartBtn.onclick = toggleCart;
  }
  
  // Cerrar modal con Escape
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && cartOpen) {
      toggleCart();
    }
  });
  
  updateCartPopup();

  // Cargar productos destacados en la página de inicio si existe
  if (typeof loadFeaturedProducts === 'function') {
    loadFeaturedProducts();
  }
  if (typeof loadFeaturedServices === 'function') {
    loadFeaturedServices();
  }
});

// =======================
// UTILIDADES ADICIONALES
// =======================
function formatCurrency(amount) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0
  }).format(amount);
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isValidPhone(phone) {
  const phoneRegex = /^(\+57|57)?[13][0-9]{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}