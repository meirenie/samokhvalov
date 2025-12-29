// Логика оформления заказа
document.addEventListener('DOMContentLoaded', function() {
    // Корзина заказа
    let cart = [];
    const freeDeliveryThreshold = 1000;
    const deliveryCost = 200;
    
    // Элементы DOM
    const orderItemsContainer = document.querySelector('.order-items');
    const orderSubtotalElement = document.getElementById('order-subtotal');
    const deliveryCostElement = document.getElementById('delivery-cost');
    const orderTotalElement = document.getElementById('order-total');
    const orderForm = document.getElementById('order-form');
    const addToOrderButtons = document.querySelectorAll('.add-to-order');
    
    // Функция обновления корзины
    function updateCart() {
        // Очищаем контейнер с товарами
        orderItemsContainer.innerHTML = '';
        
        // Если корзина пуста, показываем сообщение
        if (cart.length === 0) {
            orderItemsContainer.innerHTML = `
                <div class="empty-order">
                    <p>Выберите пиццу из меню</p>
                    <a href="menu.html" class="btn btn-secondary">Перейти в меню</a>
                </div>
            `;
            
            // Обновляем суммы
            orderSubtotalElement.textContent = '0 ₽';
            deliveryCostElement.textContent = '0 ₽';
            orderTotalElement.textContent = '0 ₽';
            
            return;
        }
        
        // Добавляем товары в корзину
        cart.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'order-item';
            itemElement.innerHTML = `
                <div class="order-item-info">
                    <h4>${item.name}</h4>
                    <div class="order-item-controls">
                        <button class="quantity-btn minus" data-id="${item.id}">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn plus" data-id="${item.id}">+</button>
                    </div>
                </div>
                <div class="order-item-price">
                    <span>${item.price * item.quantity} ₽</span>
                    <button class="remove-item" data-id="${item.id}"><i class="fas fa-trash"></i></button>
                </div>
            `;
            orderItemsContainer.appendChild(itemElement);
        });
        
        // Рассчитываем суммы
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const delivery = subtotal >= freeDeliveryThreshold ? 0 : deliveryCost;
        const total = subtotal + delivery;
        
        // Обновляем суммы на странице
        orderSubtotalElement.textContent = `${subtotal} ₽`;
        deliveryCostElement.textContent = `${delivery} ₽`;
        orderTotalElement.textContent = `${total} ₽`;
        
        // Добавляем обработчики событий для кнопок управления количеством
        const quantityButtons = document.querySelectorAll('.quantity-btn');
        quantityButtons.forEach(button => {
            button.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                const item = cart.find(item => item.id === id);
                
                if (this.classList.contains('plus')) {
                    item.quantity++;
                } else if (this.classList.contains('minus') && item.quantity > 1) {
                    item.quantity--;
                }
                
                updateCart();
            });
        });
        
        // Добавляем обработчики событий для кнопок удаления
        const removeButtons = document.querySelectorAll('.remove-item');
        removeButtons.forEach(button => {
            button.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                cart = cart.filter(item => item.id !== id);
                updateCart();
            });
        });
    }
    
    // Добавление товара в корзину
    addToOrderButtons.forEach(button => {
        button.addEventListener('click', function() {
            const id = parseInt(this.closest('.pizza-card').getAttribute('data-id'));
            const name = this.closest('.pizza-card').getAttribute('data-name');
            const price = parseInt(this.closest('.pizza-card').getAttribute('data-price'));
            
            // Проверяем, есть ли товар уже в корзине
            const existingItem = cart.find(item => item.id === id);
            
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({
                    id: id,
                    name: name,
                    price: price,
                    quantity: 1
                });
            }
            
            // Обновляем корзину
            updateCart();
            
            // Показываем уведомление
            showNotification(`Добавлено: ${name}`);
        });
    });
    
    // Функция показа уведомления
    function showNotification(message) {
        // Создаем элемент уведомления
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: #4CAF50;
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
            z-index: 10000;
            transform: translateX(150%);
            transition: transform 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Показываем уведомление
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // Скрываем уведомление через 3 секунды
        setTimeout(() => {
            notification.style.transform = 'translateX(150%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // Обработка формы заказа
    if (orderForm) {
        orderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Проверяем, есть ли товары в корзине
            if (cart.length === 0) {
                alert('Добавьте хотя бы один товар в заказ!');
                return;
            }
            
            // Собираем данные формы
            const formData = new FormData(this);
            const orderData = {
                customer: {
                    name: formData.get('name'),
                    phone: formData.get('phone'),
                    address: formData.get('address')
                },
                order: {
                    time: formData.get('time'),
                    payment: formData.get('payment'),
                    comments: formData.get('comments'),
                    items: cart,
                    subtotal: parseInt(orderSubtotalElement.textContent),
                    delivery: parseInt(deliveryCostElement.textContent),
                    total: parseInt(orderTotalElement.textContent)
                }
            };
            
            // В реальном проекте здесь была бы отправка данных на сервер
            console.log('Данные заказа:', orderData);
            
            // Показываем подтверждение заказа
            const subtotal = parseInt(orderSubtotalElement.textContent);
            const delivery = parseInt(deliveryCostElement.textContent);
            const total = parseInt(orderTotalElement.textContent);
            
            let confirmationMessage = `Спасибо за заказ, ${orderData.customer.name}!\n\n`;
            confirmationMessage += `Ваш заказ:\n`;
            
            cart.forEach(item => {
                confirmationMessage += `- ${item.name} x${item.quantity}: ${item.price * item.quantity} ₽\n`;
            });
            
            confirmationMessage += `\nСумма заказа: ${subtotal} ₽\n`;
            confirmationMessage += `Доставка: ${delivery} ₽\n`;
            confirmationMessage += `Итого: ${total} ₽\n\n`;
            confirmationMessage += `Доставка по адресу: ${orderData.customer.address}\n`;
            confirmationMessage += `Ожидаемое время доставки: ${getDeliveryTimeText(orderData.order.time)}\n`;
            confirmationMessage += `Способ оплаты: ${getPaymentMethodText(orderData.order.payment)}\n\n`;
            confirmationMessage += `Мы свяжемся с вами в ближайшее время для подтверждения заказа.`;
            
            alert(confirmationMessage);
            
            // Очищаем корзину и форму
            cart = [];
            updateCart();
            this.reset();
        });
    }
    
    // Вспомогательные функции для текста
    function getDeliveryTimeText(timeValue) {
        const times = {
            'asap': 'Как можно скорее',
            '30': 'Через 30 минут',
            '60': 'Через 1 час',
            '90': 'Через 1,5 часа',
            '120': 'Через 2 часа',
            'specific': 'Конкретное время'
        };
        
        return times[timeValue] || 'Как можно скорее';
    }
    
    function getPaymentMethodText(paymentValue) {
        const methods = {
            'cash': 'Наличными при получении',
            'card': 'Картой при получении',
            'online': 'Онлайн оплата картой'
        };
        
        return methods[paymentValue] || 'Наличными при получении';
    }
    
    // Инициализация корзины при загрузке страницы
    updateCart();
});