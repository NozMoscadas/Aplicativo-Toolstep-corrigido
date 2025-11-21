let cartData = [
    {
        id: 1,
        name: 'Cadeira de Rodas Motorizada',
        image: 'https://images.unsplash.com/photo-1581579186913-45ac3e6f0b9e?w=200',
        price: 450.00,
        period: '30 dias',
        quantity: 1
    },
    {
        id: 2,
        name: 'Muletas Canadenses',
        image: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=200',
        price: 89.90,
        period: '15 dias',
        quantity: 2
    },
    {
        id: 3,
        name: 'Andador com Rodas',
        image: 'https://images.unsplash.com/photo-1612077571532-31c8e4c6e14c?w=200',
        price: 120.00,
        period: '30 dias',
        quantity: 1
    }
];

let deliveryFees = {
    express: 25.00,
    standard: 15.00,
    pickup: 0.00
};

let selectedDelivery = 'express';
let promoDiscount = 0;
let promoCode = '';

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    renderCart();
    updateSummary();
});

// Renderizar carrinho
function renderCart() {
    const cartItemsContainer = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');
    const summarySection = document.getElementById('summarySection');
    const rentalInfo = document.getElementById('rentalInfo');
    const deliveryOptions = document.getElementById('deliveryOptions');
    const promoSection = document.getElementById('promoSection');
    
    if (cartData.length === 0) {
        cartItemsContainer.style.display = 'none';
        emptyCart.style.display = 'block';
        summarySection.style.display = 'none';
        rentalInfo.style.display = 'none';
        deliveryOptions.style.display = 'none';
        promoSection.style.display = 'none';
        document.getElementById('cartCount').textContent = '0 itens';
        return;
    }
    
    emptyCart.style.display = 'none';
    cartItemsContainer.style.display = 'block';
    summarySection.style.display = 'block';
    rentalInfo.style.display = 'block';
    deliveryOptions.style.display = 'block';
    promoSection.style.display = 'block';
    
    cartItemsContainer.innerHTML = '';
    
    cartData.forEach((item, index) => {
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.style.animationDelay = `${index * 0.1}s`;
        
        itemElement.innerHTML = `
            <div class="item-content">
                <img src="${item.image}" alt="${item.name}" class="item-image" onerror="this.src='https://via.placeholder.com/80?text=Produto'">
                <div class="item-details">
                    <div class="item-header">
                        <h3 class="item-name">${item.name}</h3>
                        <button class="remove-btn" onclick="removeItem(${item.id})" title="Remover">×</button>
                    </div>
                    <p class="item-period">Período: ${item.period}</p>
                    <div class="item-footer">
                        <div class="quantity-control">
                            <button class="qty-btn" onclick="decreaseQuantity(${item.id})">−</button>
                            <span class="quantity">${item.quantity}</span>
                            <button class="qty-btn" onclick="increaseQuantity(${item.id})">+</button>
                        </div>
                        <div class="item-price">
                            R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}
                            <div class="price-per">R$ ${item.price.toFixed(2).replace('.', ',')} / período</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        cartItemsContainer.appendChild(itemElement);
    });
    
    // Atualizar contador
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = `${totalItems} ${totalItems === 1 ? 'item' : 'itens'}`;
}

// Aumentar quantidade
function increaseQuantity(itemId) {
    const item = cartData.find(i => i.id === itemId);
    if (item) {
        item.quantity++;
        renderCart();
        updateSummary();
        showNotification('Quantidade atualizada!');
    }
}

// Diminuir quantidade
function decreaseQuantity(itemId) {
    const item = cartData.find(i => i.id === itemId);
    if (item && item.quantity > 1) {
        item.quantity--;
        renderCart();
        updateSummary();
        showNotification('Quantidade atualizada!');
    }
}

// Remover item
function removeItem(itemId) {
    if (confirm('Deseja remover este item do carrinho?')) {
        cartData = cartData.filter(item => item.id !== itemId);
        renderCart();
        updateSummary();
        showNotification('Item removido do carrinho');
    }
}

// Selecionar método de entrega
function selectDelivery(method) {
    selectedDelivery = method;
    
    // Remover seleção anterior
    document.querySelectorAll('.option-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Adicionar seleção atual
    document.querySelector(`[data-delivery="${method}"]`).classList.add('selected');
    
    updateSummary();
    showNotification('Método de entrega atualizado!');
}

// Aplicar cupom
function applyPromo() {
    const input = document.getElementById('promoCode');
    const code = input.value.trim().toUpperCase();
    
    if (!code) {
        showNotification('Digite um código de cupom', 'error');
        return;
    }
    
    // Códigos de exemplo
    const validCodes = {
        'PRIMEIRA10': 10, // 10% de desconto
        'ORTOPED20': 20,  // 20% de desconto
        'BEMVINDO': 15    // 15% de desconto
    };
    
    if (validCodes[code]) {
        promoCode = code;
        promoDiscount = validCodes[code];
        input.value = '';
        input.disabled = true;
        document.querySelector('.apply-promo-btn').textContent = '✓ Aplicado';
        document.querySelector('.apply-promo-btn').disabled = true;
        updateSummary();
        showNotification(`Cupom aplicado! ${promoDiscount}% de desconto`);
    } else {
        showNotification('Cupom inválido', 'error');
    }
}

// Atualizar resumo
function updateSummary() {
    // Calcular subtotal
    const subtotal = cartData.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Taxa de entrega
    const deliveryFee = deliveryFees[selectedDelivery];
    
    // Desconto
    const discountAmount = (subtotal * promoDiscount) / 100;
    
    // Total
    const total = subtotal + deliveryFee - discountAmount;
    
    // Atualizar valores na tela
    document.getElementById('subtotal').textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
    document.getElementById('deliveryFee').textContent = deliveryFee === 0 ? 'Grátis' : `R$ ${deliveryFee.toFixed(2).replace('.', ',')}`;
    document.getElementById('total').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    
    // Mostrar/ocultar linha de desconto
    const discountRow = document.getElementById('discountRow');
    if (promoDiscount > 0) {
        discountRow.style.display = 'flex';
        document.getElementById('discount').textContent = `- R$ ${discountAmount.toFixed(2).replace('.', ',')}`;
    } else {
        discountRow.style.display = 'none';
    }
}

// Finalizar checkout
function checkout() {
    if (cartData.length === 0) {
        showNotification('Adicione itens ao carrinho', 'error');
        return;
    }
    
    const loadingOverlay = document.getElementById('loadingOverlay');
    loadingOverlay.classList.add('active');
    
    // Simular processamento
    setTimeout(() => {
        loadingOverlay.classList.remove('active');
        
        // Dados do pedido
        const orderData = {
            items: cartData,
            delivery: selectedDelivery,
            deliveryFee: deliveryFees[selectedDelivery],
            promoCode: promoCode,
            discount: promoDiscount,
            total: calculateTotal()
        };
        
        console.log('Pedido:', orderData);
        
        alert('🎉 Pedido realizado com sucesso!\n\nVocê receberá um email com os detalhes do aluguel.');
        
        // Limpar carrinho
        cartData = [];
        promoCode = '';
        promoDiscount = 0;
        renderCart();
        updateSummary();
    }, 2000);
}

// Calcular total
function calculateTotal() {
    const subtotal = cartData.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = deliveryFees[selectedDelivery];
    const discountAmount = (subtotal * promoDiscount) / 100;
    return subtotal + deliveryFee - discountAmount;
}

// Voltar para página anterior
function goBack() {
    // Em produção, usar: window.history.back();
    showNotification('Voltando para a página anterior...');
    setTimeout(() => {
        console.log('Navegando para página anterior');
    }, 500);
}

// Ir para home
function goToHome() {
    // Em produção, usar: window.location.href = '/';
    showNotification('Indo para a página inicial...');
    setTimeout(() => {
        console.log('Navegando para home');
    }, 500);
}

// Mostrar notificação
function showNotification(message, type = 'success') {
    // Criar elemento de notificação
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'error' ? '#ff6b6b' : '#4a90e2'};
        color: white;
        padding: 12px 24px;
        border-radius: 25px;
        font-size: 14px;
        font-weight: 500;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        z-index: 10001;
        animation: slideDown 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Adicionar animações CSS dinamicamente
const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translate(-50%, -20px);
        }
        to {
            opacity: 1;
            transform: translate(-50%, 0);
        }
    }
    
    @keyframes slideUp {
        from {
            opacity: 1;
            transform: translate(-50%, 0);
        }
        to {
            opacity: 0;
            transform: translate(-50%, -20px);
        }
    }
`;
document.head.appendChild(style);