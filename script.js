// script.js

// 1. ฐานข้อมูลสินค้า (รูปจาก Wikimedia ไม่เสียแน่นอน)
const products = [
    { id: 1, name: "ทุเรียนหมอนทอง (พรีเมียม)", price: 890, img: "https://upload.wikimedia.org/wikipedia/commons/8/85/Durian.jpg", category: "seasonal" },
    { id: 2, name: "องุ่นไชน์มัสแคท", price: 450, img: "https://upload.wikimedia.org/wikipedia/commons/b/bb/Table_grapes_on_white.jpg", category: "imported" },
    { id: 3, name: "ส้มสายน้ำผึ้ง (กิโล)", price: 120, img: "https://upload.wikimedia.org/wikipedia/commons/4/43/Ambersweet_oranges.jpg", category: "thai" },
    { id: 4, name: "กล้วยหอมทอง (หวี)", price: 80, img: "https://upload.wikimedia.org/wikipedia/commons/4/4c/Bananas.jpg", category: "thai" },
    { id: 5, name: "มังคุดคัดเกรด", price: 150, img: "https://upload.wikimedia.org/wikipedia/commons/a/a2/Mangosteen.jpeg", category: "seasonal" },
    { id: 6, name: "กระเช้าเยี่ยมผู้ใหญ่", price: 1590, img: "https://upload.wikimedia.org/wikipedia/commons/5/52/Fruit_Basket.jpg", category: "gift" }
];

// 2. โหลดตะกร้าจาก Memory
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentCategory = 'all';

// 3. ฟังก์ชันแสดงสินค้า (ใช้ได้ทั้งหน้าแรกและหน้าค้นหา)
function renderProducts(containerId, productList = null) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // ถ้าไม่ส่งรายการมา ให้ใช้รายการทั้งหมด
    const displayList = productList || products;

    if (displayList.length === 0) {
        container.innerHTML = `<div class="col-12 text-center py-5 text-muted">ไม่พบผลไม้ที่คุณค้นหาครับ</div>`;
        return;
    }

    container.innerHTML = displayList.map(p => `
        <div class="col-md-4 col-sm-6 mb-4">
            <div class="product-card">
                <img src="${p.img}" class="product-img" alt="${p.name}">
                <div class="card-body">
                    <h5 class="fw-bold">${p.name}</h5>
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <span class="price">${p.price}.-</span>
                        <span class="badge bg-light text-dark border">${p.category}</span>
                    </div>
                    <button onclick="addToCart(${p.id}, this)" class="btn-add">
                        <i class="fas fa-cart-plus me-2"></i>ใส่ตะกร้า
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// 4. ระบบกรองและค้นหา (Search & Filter)
function filterCategory(category, btnElement) {
    currentCategory = category;
    
    // จัดการสีปุ่ม
    document.querySelectorAll('.btn-outline-success').forEach(btn => btn.classList.remove('active'));
    if(btnElement) btnElement.classList.add('active');

    filterSystem();
}

function filterSystem() {
    const searchText = document.getElementById('search-box') ? document.getElementById('search-box').value.toLowerCase() : '';
    
    const filteredProducts = products.filter(p => {
        const matchCategory = (currentCategory === 'all') || (p.category === currentCategory);
        const matchSearch = p.name.toLowerCase().includes(searchText);
        return matchCategory && matchSearch;
    });

    renderProducts('all-products', filteredProducts);
}

// 5. เพิ่มสินค้าลงตะกร้า
function addToCart(id, btn) {
    const product = products.find(p => p.id === id);
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    
    updateCartIcon();
    saveCart();
    
    // Animation ปุ่ม
    if(btn) {
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> เรียบร้อย';
        btn.classList.replace('btn-add', 'btn-success');
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.classList.replace('btn-success', 'btn-add');
        }, 1000);
    }
}

// 6. จัดการตะกร้า (ไอคอนและเซฟ)
function updateCartIcon() {
    const badge = document.getElementById('cart-count');
    if (badge) {
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        badge.innerText = totalQty;
        badge.style.display = totalQty > 0 ? 'block' : 'none';
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// 7. หน้าตะกร้า: แสดงรายการและคำนวณเงิน
function renderCart() {
    const cartTable = document.getElementById('cart-items');
    if (!cartTable) return;

    if (cart.length === 0) {
        cartTable.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">ยังไม่มีสินค้าในตะกร้า</td></tr>';
        calculateFinalTotal();
        return;
    }

    cartTable.innerHTML = cart.map((item, index) => `
        <tr>
            <td>
                <div class="d-flex align-items-center">
                    <img src="${item.img}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px; margin-right: 10px;">
                    ${item.name}
                </div>
            </td>
            <td>${item.price}</td>
            <td>
                <button class="btn btn-sm btn-light border" onclick="changeQty(${index}, -1)">-</button>
                <span class="mx-2">${item.qty}</span>
                <button class="btn btn-sm btn-light border" onclick="changeQty(${index}, 1)">+</button>
            </td>
            <td>${(item.price * item.qty).toLocaleString()}.-</td>
            <td><button class="btn btn-sm text-danger" onclick="removeFromCart(${index})"><i class="fas fa-trash"></i></button></td>
        </tr>
    `).join('');

    calculateFinalTotal();
}

// 8. คำนวณยอดรวมสุทธิ (สินค้า + ค่าส่ง - โปรโมชั่น)
function calculateFinalTotal() {
    const totalEl = document.getElementById('cart-total');
    const shipEl = document.getElementById('shipping-cost');
    const grandEl = document.getElementById('grand-total');
    const zoneSelect = document.getElementById('c-zone');

    if (!totalEl || !grandEl) return;

    // ราคาสินค้า
    let subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    totalEl.innerText = subtotal.toLocaleString();

    // ค่าส่ง
    let shippingFee = zoneSelect ? parseInt(zoneSelect.value) : 0;
    
    // โปรส่งฟรีถ้าเกิน 1000
    if (subtotal >= 1000) {
        if(shipEl && zoneSelect && zoneSelect.value > 0) {
            shipEl.innerHTML = `<span class="text-muted text-decoration-line-through">${shippingFee}</span> <span class="text-success fw-bold">ฟรี (ครบ 1,000)</span>`;
        } else if(shipEl) {
             shipEl.innerText = '0 บาท';
        }
        shippingFee = 0;
    } else {
        if(shipEl) shipEl.innerText = shippingFee + ' บาท';
    }

    // ยอดรวม
    grandEl.innerText = (subtotal + shippingFee).toLocaleString();
}

function changeQty(index, change) {
    cart[index].qty += change;
    if (cart[index].qty <= 0) cart.splice(index, 1);
    saveCart();
    renderCart();
    updateCartIcon();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
    updateCartIcon();
}

// 9. ส่งออเดอร์ทางไลน์
function checkoutViaLine() {
    if (cart.length === 0) return alert('ตะกร้าว่างเปล่าครับ');

    const name = document.getElementById('c-name').value;
    const phone = document.getElementById('c-phone').value;
    const address = document.getElementById('c-address').value;
    const zoneSelect = document.getElementById('c-zone');
    
    if (!name || !phone || !address) return alert('กรุณากรอกข้อมูลจัดส่งให้ครบถ้วน');

    let msg = `🛒 *ออเดอร์ใหม่จากคุณ ${name}*\n`;
    msg += `📞 โทร: ${phone}\n`;
    msg += `📍 ส่งที่: ${address}\n`;
    msg += `------------------\n`;
    
    cart.forEach(item => {
        msg += `${item.name} x ${item.qty} = ${(item.price * item.qty).toLocaleString()}.- \n`;
    });
    
    const zoneText = zoneSelect.options[zoneSelect.selectedIndex].text;
    const grandTotal = document.getElementById('grand-total').innerText;

    msg += `------------------\n`;
    msg += `🚚 ค่าส่ง: ${zoneText}\n`;
    msg += `💰 *ยอดสุทธิ ${grandTotal} บาท*`;

    const encodedMsg = encodeURIComponent(msg);
    // ใส่ Line ID ร้านคุณตรงนี้
    window.location.href = `https://line.me/R/oaMessage/@309wiubu/?${encodedMsg}`;
    localStorage.removeItem('cart');
    cart = [];
    renderCart();
    updateCartIcon();
}

// เริ่มทำงาน
document.addEventListener('DOMContentLoaded', () => {
    updateCartIcon();
    
    // หน้าแรก: โชว์ 3 ชิ้น
    if (document.getElementById('featured-products')) {
        renderProducts('featured-products', products.slice(0, 3));
    }
    
    // หน้าสินค้าทั้งหมด: โชว์หมด
    if (document.getElementById('all-products')) {
        renderProducts('all-products');
    }
    
    // หน้าตะกร้า
    if (document.getElementById('cart-items')) {
        renderCart();
    }
});