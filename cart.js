// Логика корзины с использованием localStorage
document.addEventListener('DOMContentLoaded', function() {
    // Инициализация корзины
    let cart = JSON.parse(localStorage.getItem('korochkiCart')) || [];
    
    // Элементы для отображения количества товаров в корзине
    const cartCountElements = document.querySelectorAll('.cart-count');
    
    // Функция обновления счетчика корзины
    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        cartCountElements.forEach(element => {
            element.textContent = totalItems;
            element.style.display = totalItems > 0 ? 'inline-block' : 'none';
        });
    }
    
    // Функция сохранения корзины в localStorage
    function saveCart() {
        localStorage.setItem('korochkiCart', JSON.stringify(cart));
        updateCartCount();
    }
    
    // Функция добавления товара в корзину
    window.addToCart = function(productId, productName, productPrice, productImage = '') {
        // Поиск товара в корзине
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                id: productId,
                name: productName,
                price: productPrice,
                image: productImage,
                quantity: 1
            });
        }
        
        saveCart();
        
        // Показываем уведомление
        showNotification(`Добавлено в корзину: ${productName}`);
        
        return false;
    };
    
    // Функция удаления товара из корзины
    window.removeFromCart = function(productId) {
        cart = cart.filter(item => item.id !== productId);
        saveCart();
    };
    
    // Функция изменения количества товара
    window.updateCartItem = function(productId, newQuantity) {
        const item = cart.find(item => item.id === productId);
        
        if (item) {
            if (newQuantity > 0) {
                item.quantity = newQuantity;
            } else {
                cart = cart.filter(item => item.id !== productId);
            }
            
            saveCart();
        }
    };
    
    // Функция получения содержимого корзины
    window.getCart = function() {
        return [...cart];
    };
    
    // Функция очистки корзины
    window.clearCart = function() {
        cart = [];
        saveCart();
    };
    
    // Функция расчета общей суммы
    window.getCartTotal = function() {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    };
    
    // Функция показа уведомления
    function showNotification(message) {
        // Проверяем, не существует ли уже уведомление
        let notification = document.querySelector('.cart-notification');
        
        if (!notification) {
            notification = document.createElement('div');
            notification.className = 'cart-notification';
            document.body.appendChild(notification);
        }
        
        notification.textContent = message;
        notification.classList.add('show');
        
        // Скрываем уведомление через 3 секунды
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
    
    // Добавляем иконку корзины в шапку
    function addCartIconToHeader() {
        const headerActions = document.querySelector('.header-actions');
        
        if (headerActions && !document.querySelector('.cart-icon-header')) {
            const cartIcon = document.createElement('a');
            cartIcon.href = 'order.html';
            cartIcon.className = 'cart-icon-header';
            cartIcon.innerHTML = `
                <i class="fas fa-shopping-cart"></i>
                <span class="cart-count">0</span>
            `;
            
            // Вставляем иконку корзины перед кнопкой заказа
            const orderBtn = headerActions.querySelector('.btn');
            if (orderBtn) {
                headerActions.insertBefore(cartIcon, orderBtn);
            } else {
                headerActions.appendChild(cartIcon);
            }
            
            // Обновляем счетчик
            updateCartCount();
        }
    }
    
    // Инициализация
    addCartIconToHeader();
    updateCartCount();
    
    // Стили для уведомления
    const style = document.createElement('style');
    style.textContent = `
        .cart-notification {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background-color: #4CAF50;
            color: white;
            padding: 15px 25px;
            border-radius: 5px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 10000;
            transform: translateY(100px);
            opacity: 0;
            transition: transform 0.3s ease, opacity 0.3s ease;
        }
        
        .cart-notification.show {
            transform: translateY(0);
            opacity: 1;
        }
        
        .cart-icon-header {
            position: relative;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 40px;
            height: 40px;
            background-color: #f8f8f8;
            border-radius: 50%;
            margin-right: 10px;
            color: #333;
            font-size: 1.2rem;
            transition: all 0.3s ease;
        }
        
        .cart-icon-header:hover {
            background-color: #ff6b35;
            color: white;
            transform: scale(1.1);
        }
        
        .cart-icon-header .cart-count {
            position: absolute;
            top: -5px;
            right: -5px;
            background-color: #ff6b35;
            color: white;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            font-size: 0.7rem;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
        }
    `;
    document.head.appendChild(style);
});