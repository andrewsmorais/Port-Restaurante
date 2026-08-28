// ==========================================================================
// WhatsApp Ordering System & Cart State Management
// ==========================================================================

const WHATSAPP_NUMBER = "5512991842793";
let cart = [];

/**
 * Format number to BRL Currency (e.g., 15.99 -> 15,99)
 */
function formatPrice(price) {
    return price.toFixed(2).replace('.', ',');
}

/**
 * Add an item to the cart, or increment quantity if it already exists
 */
function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ id, name, price, qty: 1 });
    }
    
    updateCartUI();
    
    // Optional: Open cart automatically when an item is added
    // openCart(); 
}

/**
 * Update quantity of a specific item
 */
function updateQuantity(id, delta) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
            removeFromCart(id);
        } else {
            updateCartUI();
        }
    }
}

/**
 * Instantly remove an item from the cart
 */
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

/**
 * Master UI update function to sync State with DOM
 */
function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.qty * item.price), 0);
    
    // 1. Update Header Badge
    const badge = document.getElementById('cart-badge');
    if (badge) {
        badge.innerText = totalItems;
        if (totalItems > 0) {
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
    
    // 2. Update Floating Bottom Bar
    const floatingBar = document.getElementById('floating-cart');
    if (floatingBar) {
        document.getElementById('fc-count').innerText = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;
        document.getElementById('fc-total').innerText = `R$ ${formatPrice(totalPrice)}`;
        
        if (totalItems > 0) {
            floatingBar.classList.remove('hidden');
        } else {
            floatingBar.classList.add('hidden');
        }
    }
    
    // 3. Update Cart Modal/Sidebar List
    renderCartModalItems();
}

/**
 * Render items inside the Cart Sidebar
 */
function renderCartModalItems() {
    const container = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('cart-modal-total');
    
    if (!container || !totalEl) return;
    
    if (cart.length === 0) {
        container.innerHTML = '<p class="empty-cart">Seu carrinho está vazio.</p>';
        totalEl.innerText = 'R$ 0,00';
        return;
    }
    
    let html = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.qty * item.price;
        total += itemTotal;
        
        html += `
            <div class="cart-item">
                <div class="ci-details">
                    <h4>${item.name}</h4>
                    <span class="ci-price">R$ ${formatPrice(item.price)}</span>
                </div>
                <div class="ci-actions">
                    <div class="qty-control">
                        <button onclick="updateQuantity('${item.id}', -1)" aria-label="Diminuir quantidade">-</button>
                        <span>${item.qty}</span>
                        <button onclick="updateQuantity('${item.id}', 1)" aria-label="Aumentar quantidade">+</button>
                    </div>
                    <button class="btn-remove" onclick="removeFromCart('${item.id}')" aria-label="Remover item">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    totalEl.innerText = `R$ ${formatPrice(total)}`;
}

/**
 * Sidebar Controls
 */
function openCart() {
    document.getElementById('cart-modal').classList.remove('hidden');
}

function closeCart() {
    document.getElementById('cart-modal').classList.add('hidden');
}

/**
 * Toggle placeholder text based on Order Type selection
 */
function toggleAddressField() {
    const type = document.querySelector('input[name="orderType"]:checked').value;
    const locInput = document.getElementById('cart-location');
    
    if (type === 'mesa') {
        locInput.placeholder = 'Número da Mesa (ex: Mesa 04)';
    } else {
        locInput.placeholder = 'Endereço de Entrega Completo';
    }
}

/**
 * Build WhatsApp text and redirect the user
 */
function checkout() {
    if (cart.length === 0) {
        alert("Seu carrinho está vazio! Adicione alguns itens antes de finalizar o pedido.");
        return;
    }
    
    const name = document.getElementById('cart-name').value.trim();
    const location = document.getElementById('cart-location').value.trim();
    const obs = document.getElementById('cart-obs').value.trim();
    const type = document.querySelector('input[name="orderType"]:checked').value;

    if (!name || !location) {
        alert(`Por favor, preencha seu nome e ${type === 'mesa' ? 'o número da mesa' : 'o endereço de entrega'} para continuar.`);
        return;
    }

    // Start building the message
    let text = `*NOVO PEDIDO - VERDEO KITCHEN & BAR*\n\n`;
    text += `*Cliente:* ${name}\n`;
    text += `*Tipo de Pedido:* ${type === 'mesa' ? 'Restaurante (Mesa)' : 'Delivery'}\n`;
    text += `*${type === 'mesa' ? 'Mesa' : 'Endereço'}:* ${location}\n\n`;
    
    text += `*🍽 ITENS DO PEDIDO:*\n`;
    
    let total = 0;
    cart.forEach(item => {
        const itemTotal = item.qty * item.price;
        text += `▪ ${item.qty}x ${item.name} (R$ ${formatPrice(item.price)})\n`;
        total += itemTotal;
    });

    text += `\n*💰 TOTAL:* R$ ${formatPrice(total)}\n`;
    
    if (obs) {
        text += `\n*📝 Observações:* ${obs}\n`;
    }

    // Encode text to be URL-friendly
    const encodedText = encodeURIComponent(text);
    
    // Open WhatsApp API in new tab
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedText}`, '_blank');
}

// Initial UI render (ensures everything is hidden correctly on load)
document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();
});
