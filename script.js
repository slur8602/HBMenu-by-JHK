// 장바구니/테이블 데이터
let cart = {};
let savedTables = {}; // { tableNumber: { items: {...}, total: number, timestamp } }

// 카테고리 필터링 기능
document.addEventListener('DOMContentLoaded', function() {
    const categoryButtons = document.querySelectorAll('.category-btn');
    const menuCategories = document.querySelectorAll('.menu-category');
    const saveCartBtn = document.getElementById('saveCartBtn');
    const shareCartBtn = document.getElementById('shareCartBtn');
    const tableNumberInput = document.getElementById('tableNumber');
    const savedTableLabel = document.getElementById('savedTableLabel');

    // 초기 상태: 전체 메뉴 표시
    function showAllCategories() {
        menuCategories.forEach(category => {
            category.classList.add('active');
        });
    }

    // 카테고리 버튼 클릭 이벤트
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.getAttribute('data-category');

            // 모든 버튼에서 active 클래스 제거
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            // 클릭한 버튼에 active 클래스 추가
            this.classList.add('active');

            // 모든 메뉴 카테고리 숨기기
            menuCategories.forEach(cat => cat.classList.remove('active'));

            if (category === 'all') {
                // 전체 보기
                showAllCategories();
            } else {
                // 선택한 카테고리만 표시
                const selectedCategory = document.querySelector(`.menu-category[data-category="${category}"]`);
                if (selectedCategory) {
                    selectedCategory.classList.add('active');
                }
            }

            // 스크롤을 상단으로 이동
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    });

    // 초기화: 전체 메뉴 표시
    showAllCategories();

    // 모든 메뉴 아이템에 수량 조절 UI 추가
    initializeMenuItems();

    // 전체 삭제 버튼 이벤트
    document.getElementById('clearCartBtn').addEventListener('click', clearCart);

    // 테이블 저장/공유 버튼 이벤트
    if (saveCartBtn) {
        saveCartBtn.addEventListener('click', saveCurrentTable);
    }
    if (shareCartBtn) {
        shareCartBtn.addEventListener('click', shareCurrentTable);
    }

    // 저장된 테이블 불러오기
    loadSavedTables();
});

// 메뉴 아이템 초기화
function initializeMenuItems() {
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach(item => {
        const menuNameEl = item.querySelector('h3');
        const menuDescEl = item.querySelector('.menu-desc');
        const menuPriceEl = item.querySelector('.menu-price');
        const categoryEl = item.closest('.menu-category');
        
        if (!menuNameEl || !menuPriceEl) return;
        
        const vietnameseName = menuNameEl.textContent.trim();
        const priceText = menuPriceEl.textContent.trim();
        
        // 가격 파싱 (예: "65.000Đ" -> 65000)
        const price = parseInt(priceText.replace(/[^\d]/g, ''));
        
        // 영어 이름 추출 (menu-desc에서 첫 부분 또는 전체를 영어 이름으로 사용)
        let englishName = '';
        if (menuDescEl) {
            const descText = menuDescEl.textContent.trim();
            // 설명에서 영어 이름 추출
            // 패턴 1: "ENGLISH NAME / DESCRIPTION" 형식
            // 패턴 2: "ENGLISH NAME: DESCRIPTION" 형식
            // 패턴 3: "ENGLISH NAME - DESCRIPTION" 형식
            let match = descText.match(/^([^/:]+?)(?:\s*[\/:\-]|$)/);
            if (match) {
                englishName = match[1].trim();
                // 너무 긴 경우 (설명 전체인 경우) 처리
                if (englishName.length > 80) {
                    // 첫 문장만 추출
                    const firstSentence = englishName.match(/^([^.!?]+)/);
                    if (firstSentence) {
                        englishName = firstSentence[1].trim();
                    }
                }
            } else {
                // 전체 설명이 영어 이름인 경우
                englishName = descText;
            }
        }
        
        // 영어 이름 매핑 (이미지에서 본 정보 기반)
        const englishNameMap = {
            'BỘT CHIÊN TRUYỀN THỐNG': 'Traditional Stir Fried Rice Flour Cake',
            'BỘT CHIÊN TÔM': 'Shrimp Stir Fried Rice Flour Cake',
            'BỘT CHIÊN HÀU': 'Oyster Stir Fried Rice Flour Cake',
            'BÚN HẢI SẢN': 'Seafood Noodles Soup',
            'TRỨNG OPLA, XÀ LÁCH, XÚC XÍCH VÀ BÁNH MÌ': 'English Breakfast',
            'BÁNH MÌ CHẢO': 'Vietnamese Pan Bread',
            'CÁ MÒI SỐT CÀ': 'Sardines Tomato Sauce',
            'BÁNH MÌ SANDWICH PHÔ MAI GIĂM BÔNG': 'Ham Cheese Sandwich',
            'BỮA SÁNG DINH DƯỠNG': 'The Healthy Breakfast',
            'MÌ BÒ KHO': 'Braised Beef Noodles',
            'SỦI CẢO TÔM THỊT': 'Shrimp & Pork Dumpling',
            'BÚN CHẢ GIÒ': 'Vietnamese Spring Roll Noodles',
            'BÁNH MÌ BÒ KHO': 'Braised Beef, Bread & Soup',
            'HỦ TIẾU BÒ KHO': 'Braised Beef Noodles',
            'SALAD TÔM NGŨ CỐC': 'Shrimp Salad with Parmesan Cheese & Cereals',
            'SALAD RONG BIỂN GÀ': 'Fillet Chicken Seaweed Salad',
            'CANH CẢI THÌA': 'Bok Choy Soup with Mince Pork',
            'CANH RONG BIỂN': 'Seaweed Soup with Mince Pork',
            'RAU MUỐNG XÀO TỎI': 'Stir Fried Morning Glory with Garlic',
            'BÔNG CẢI XÀO THẬP CẨM': 'Stir Fried Vegetable',
            'HẬU PHÔ MAI (5 CON)': 'Cheese Oyster (5 pcs)',
            'MỰC HẤP NƯỚC MẮM GỪNG': 'Steamed Squid with Ginger Fish Sauce',
            'VẸM XANH HẤP THÁI KEM': 'Steamed Mussels Sweet & Sour Cream',
            'TÔM ĐẠI DƯƠNG SỐT BƠ TỎI PHÔ MAI': 'Ocean Prawn Garlic Butter with Cheese Sauce',
            'BÁNH MÌ VIỆT NAM': 'Vietnamese Meat Bread',
            'CƠM XÀO BÒ': 'Stir Fried Rice with Beef',
            'MÌ XÀO BÒ': 'Stir Fried Noodles with Beef',
            'NUI XÀO BÒ': 'Stir Fried Macaroni with Beef',
            'CƠM GÀ SỐT MẮM TỎI': 'Steamed Rice Chicken with Garlic Fish Sauce',
            'MÌ XÀO HẢI SẢN': 'Stir Fried Noodles with Shrimp & Squid',
            'CƠM CHIÊN THƯỢNG HẠNG': 'Premium Fried Rice with Shrimp, Crab in Egg',
            'BÒ SỐT TIÊU VÀ BÁNH MÌ': 'Beef on Pan Vietnamese, Pepper Sauce & Bread',
            'CƠM TRẮNG': 'Extra Steam Rice',
            'BÁNH MÌ': 'Extra Bread',
            'BÒ THƯỢNG HẠNG 200G': 'Premium Beef Steak 200G',
            'BÒ THƯỢNG HẠNG 400G': 'Premium Beef Steak 400G',
            'BÁNH MÌ BƠ TỎI': 'Garlic Butter Bread',
            'NUI PHÔ MAI': 'Mac & Cheese',
            'KHOAI TÂY CHIÊN': 'French Fried',
            'HERBAL TEA': 'Herbal Tea',
            'KUMQUAT JUICE': 'Kumquat Juice',
            'ICED COFFEE': 'Iced Coffee',
            'HOT COFFEE': 'Hot Coffee',
            'ICED/HOT MILK COFFEE': 'Iced/Hot Milk Coffee',
            'ICED/HOT WHITE COFFEE': 'Iced/Hot White Coffee',
            'WATERMELON JUICE': 'Watermelon Juice',
            'ORANGE JUICE': 'Orange Juice',
            'PINEAPPLE JUICE': 'Pineapple Juice',
            'PASSION FRUIT JUICE': 'Passion Fruit Juice',
            'CARROT JUICE': 'Carrot Juice',
            'COCONUT JUICE': 'Coconut Juice',
            'MIXED 2 JUICES': 'Mixed 2 Juices',
            'COKE/COKE ZERO': 'Coke/Coke Zero',
            'PEPSI': 'Pepsi',
            'SPRITE': 'Sprite',
            'MINERAL WATER': 'Mineral Water',
            'BIVINA': 'Bivina',
            'SAPPORO': 'Sapporo',
            'BLANC 1664': 'Blanc 1664',
            'HN AUTUMN': 'HN Autumn',
            'PILSNER': 'Pilsner',
            'SOJU CHAMISUL': 'Soju Chamisul',
            'FLAN CAKE': 'Flan Cake'
        };
        
        // 매핑된 영어 이름이 있으면 사용
        if (englishNameMap[vietnameseName]) {
            englishName = englishNameMap[vietnameseName];
        } else if (!englishName || englishName.length > 100) {
            // 영어 이름이 없거나 너무 길면 베트남어 이름 사용
            englishName = vietnameseName;
        }
        
        // 메뉴 이름을 영어와 베트남어로 표시
        menuNameEl.innerHTML = `
            <span class="menu-name-english">${englishName}</span>
            <span class="menu-name-vietnamese">${vietnameseName}</span>
        `;
        
        // data 속성 추가 (표시용으로는 영어+베트남어 조합 사용)
        const displayName = `${englishName} (${vietnameseName})`;
        item.setAttribute('data-name', displayName);
        item.setAttribute('data-base-name', displayName);
        item.setAttribute('data-price', price);
        item.setAttribute('data-english-name', englishName);
        item.setAttribute('data-vietnamese-name', vietnameseName);
        
        // 스테이크 메뉴라면 굽기 선택 추가
        const isSteak = categoryEl && categoryEl.dataset.category === 'steak';
        if (isSteak && !item.querySelector('.cook-select')) {
            const menuContent = item.querySelector('.menu-content');
            const selectWrap = document.createElement('div');
            selectWrap.className = 'cook-select-wrap';
            selectWrap.innerHTML = `
                <label class="cook-select-label">굽기</label>
                <select class="cook-select">
                    <option value="Rare">Rare</option>
                    <option value="Medium Rare" selected>Medium Rare</option>
                    <option value="Medium">Medium</option>
                    <option value="Medium Well">Medium Well</option>
                    <option value="Well-done">Well-done</option>
                </select>
            `;
            menuContent.appendChild(selectWrap);
            const selectEl = selectWrap.querySelector('select');
            selectEl.addEventListener('change', () => onVariantChange(item));
        }
        
        // 수량 조절 UI가 없으면 추가
        if (!item.querySelector('.quantity-controls')) {
            const menuContent = item.querySelector('.menu-content');
            const quantityControls = document.createElement('div');
            quantityControls.className = 'quantity-controls';
            quantityControls.innerHTML = `
                <button class="qty-btn minus" onclick="changeQuantity(this, -1)">−</button>
                <span class="quantity-display">0</span>
                <button class="qty-btn plus" onclick="changeQuantity(this, 1)">+</button>
            `;
            menuContent.appendChild(quantityControls);
        }
    });
}

// 수량 변경 함수
function changeQuantity(button, delta) {
    const menuItem = button.closest('.menu-item');
    const quantityDisplay = menuItem.querySelector('.quantity-display');
    let currentQuantity = parseInt(quantityDisplay.textContent) || 0;
    currentQuantity += delta;
    if (currentQuantity < 0) currentQuantity = 0;
    quantityDisplay.textContent = currentQuantity;
    updateCartItem(menuItem, currentQuantity);
    updateCartDisplay();
}

// 장바구니 표시 업데이트
function updateCartDisplay() {
    const cartSummary = document.getElementById('cartSummary');
    const cartItems = document.getElementById('cartItems');
    const totalPrice = document.getElementById('totalPrice');
    const savedTableLabel = document.getElementById('savedTableLabel');
    const tableNumberInput = document.getElementById('tableNumber');
    
    // 장바구니가 비어있으면 숨김
    if (Object.keys(cart).length === 0) {
        cartSummary.style.display = 'none';
        if (savedTableLabel) savedTableLabel.style.display = 'none';
        return;
    }
    
    // 장바구니 표시
    cartSummary.style.display = 'block';
    
    // 장바구니 아이템 목록 생성
    cartItems.innerHTML = '';
    let total = 0;
    
    Object.values(cart).forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const englishName = item.englishName || item.name;
        const vietnameseName = item.vietnameseName || '';
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <span class="cart-item-name">
                    <span class="cart-item-name-english">${englishName}${item.variant ? ` (${item.variant})` : ''}</span>
                    ${vietnameseName ? `<span class="cart-item-name-vietnamese">${vietnameseName}</span>` : ''}
                </span>
                <span class="cart-item-details">${item.quantity}개 × ${formatPrice(item.price)}</span>
            </div>
            <div class="cart-item-total">${formatPrice(itemTotal)}</div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    // 총 가격 표시
    totalPrice.textContent = formatPrice(total);

    // 저장된 테이블 라벨 표시
    if (savedTableLabel && tableNumberInput) {
        const tableNumber = tableNumberInput.value.trim();
        if (tableNumber && savedTables[tableNumber]) {
            const saved = savedTables[tableNumber];
            savedTableLabel.style.display = 'block';
            savedTableLabel.textContent = `저장됨: 테이블 ${tableNumber} • ${formatPrice(saved.total)} • ${formatTimestamp(saved.timestamp)}`;
        } else {
            savedTableLabel.style.display = 'none';
        }
    }
}

// 가격 포맷팅
function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'Đ';
}

// 타임스탬프 포맷팅
function formatTimestamp(ts) {
    const d = new Date(ts);
    const pad = (n) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// 장바구니 전체 삭제
function clearCart() {
    cart = {};
    
    // 모든 수량 표시를 0으로 리셋
    document.querySelectorAll('.quantity-display').forEach(display => {
        display.textContent = '0';
    });
    
    // 장바구니 표시 업데이트
    updateCartDisplay();
}

// 헬퍼: 메뉴 키 계산
function getMenuKey(menuItem, variant) {
    const baseName = menuItem.getAttribute('data-base-name') || menuItem.getAttribute('data-name');
    return variant ? `${baseName} [${variant}]` : baseName;
}

// 헬퍼: 굽기(variant) 가져오기
function getVariant(menuItem) {
    const select = menuItem.querySelector('.cook-select');
    return select ? select.value : '';
}

// 헬퍼: 동일 베이스 이름 항목 제거
function removeSameBase(menuItem) {
    const baseName = menuItem.getAttribute('data-base-name') || menuItem.getAttribute('data-name');
    Object.keys(cart).forEach(key => {
        if (key.startsWith(baseName)) {
            delete cart[key];
        }
    });
}

// 장바구니 아이템 업데이트
function updateCartItem(menuItem, quantity) {
    const price = parseInt(menuItem.getAttribute('data-price')) || 0;
    const englishName = menuItem.getAttribute('data-english-name') || menuItem.getAttribute('data-name');
    const vietnameseName = menuItem.getAttribute('data-vietnamese-name') || '';
    const variant = getVariant(menuItem);
    const key = getMenuKey(menuItem, variant);

    // 기존 동일 베이스 이름 항목 제거 후 새로 반영
    removeSameBase(menuItem);

    if (quantity > 0) {
        cart[key] = {
            name: key,
            price,
            quantity,
            variant,
            englishName,
            vietnameseName
        };
    }
}

// 굽기 선택 변경 시 현재 수량이 있으면 장바구니에 반영
function onVariantChange(menuItem) {
    const quantityDisplay = menuItem.querySelector('.quantity-display');
    const qty = parseInt(quantityDisplay?.textContent || '0');
    if (qty > 0) {
        updateCartItem(menuItem, qty);
        updateCartDisplay();
    }
}

// 저장된 테이블 불러오기 (localStorage)
function loadSavedTables() {
    try {
        const raw = localStorage.getItem('savedTables');
        if (raw) {
            savedTables = JSON.parse(raw);
        }
    } catch (e) {
        savedTables = {};
    }
}

// 저장된 테이블 저장하기 (localStorage)
function persistSavedTables() {
    localStorage.setItem('savedTables', JSON.stringify(savedTables));
}

// 현재 장바구니를 테이블 번호로 저장
function saveCurrentTable() {
    const tableNumberInput = document.getElementById('tableNumber');
    if (!tableNumberInput) return;

    const tableNumber = tableNumberInput.value.trim();
    if (!tableNumber) {
        alert('테이블 번호를 입력해주세요.');
        return;
    }

    if (Object.keys(cart).length === 0) {
        alert('선택한 메뉴가 없습니다.');
        return;
    }

    let total = 0;
    Object.values(cart).forEach(item => total += item.price * item.quantity);

    savedTables[tableNumber] = {
        items: cart,
        total,
        timestamp: Date.now()
    };
    persistSavedTables();
    alert(`테이블 ${tableNumber}에 저장했습니다.`);
    updateCartDisplay();
}

// 현재 테이블 데이터를 복사/공유
async function shareCurrentTable() {
    const tableNumberInput = document.getElementById('tableNumber');
    if (!tableNumberInput) return;

    const tableNumber = tableNumberInput.value.trim();
    if (!tableNumber) {
        alert('테이블 번호를 입력해주세요.');
        return;
    }

    if (Object.keys(cart).length === 0) {
        alert('선택한 메뉴가 없습니다.');
        return;
    }

    let total = 0;
    Object.values(cart).forEach(item => total += item.price * item.quantity);

    const payload = {
        table: tableNumber,
        total,
        items: Object.values(cart).map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            total: item.price * item.quantity,
            variant: item.variant
        }))
    };

    const text = [
        `테이블: ${payload.table}`,
        ...payload.items.map(it => `- ${it.name}${it.variant ? ` (${it.variant})` : ''} x${it.quantity} = ${formatPrice(it.total)} (${formatPrice(it.price)})`),
        `합계: ${formatPrice(payload.total)}`
    ].join('\n');

    // Web Share API 우선 사용
    if (navigator.share) {
        try {
            await navigator.share({
                title: `테이블 ${payload.table} 주문`,
                text
            });
            return;
        } catch (e) {
            // fallthrough to clipboard
        }
    }

    // 클립보드 복사
    try {
        await navigator.clipboard.writeText(text);
        alert('주문 내역을 클립보드에 복사했습니다.');
    } catch (e) {
        // fallback: prompt
        window.prompt('복사해서 공유하세요:', text);
    }
}
