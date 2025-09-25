// ------------------------------
// โหลด / บันทึกข้อมูลจาก LocalStorage
// ------------------------------
function loadItems() {
    const data = localStorage.getItem("items");
    return data ? JSON.parse(data) : [
        { id: 1, name: "เสื้อผ้า", description: "เสื้อผ้าใหม่เอี่ยม", quantity: 10, lat: 13.7563, lng: 100.5018, contactName: "คุณสมชาย", contactPhone: "081-123-4567", category: "เสื้อผ้า & เครื่องแต่งกาย" },
        { id: 2, name: "หนังสือ", description: "หนังสือเรียน", quantity: 5, lat: 13.75, lng: 100.52, contactName: "คุณสมศรี", contactPhone: "089-765-4321", category: "หนังสือ & การศึกษา" }
    ];
}

function saveItems() {
    localStorage.setItem("items", JSON.stringify(items));
}

// ------------------------------
// ข้อมูลหลัก
// ------------------------------
let items = loadItems();

// ------------------------------
// แสดงรายการหมวดหมู่
// ------------------------------
const categories = ["ทั้งหมด", "เสื้อผ้า & เครื่องแต่งกาย", "ของกิน & อุปโภคบริโภค", "เฟอร์นิเจอร์ & ของใช้ในบ้าน", "เครื่องใช้ไฟฟ้า & อิเล็กทรอนิกส์", "หนังสือ & การศึกษา", "ของเล่น & สันทนาการ", "สุขภาพ & ความงาม", "สัตว์เลี้ยง", "อื่น ๆ / เบ็ดเตล็ด"];

function renderCategories() {
    const categoryMenu = document.getElementById("category-menu");
    if (categoryMenu) {
        categoryMenu.innerHTML = "";
        categories.forEach(cat => {
            const button = document.createElement("button");
            button.textContent = cat;
            button.className = "category-button";
            button.onclick = () => {
                document.querySelectorAll('.category-button').forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                renderItems(cat);
            };
            categoryMenu.appendChild(button);
        });
        // ตั้งค่าปุ่ม "ทั้งหมด" ให้เป็น Active ตอนเริ่มต้น
        document.querySelector('#category-menu .category-button').classList.add('active');
    }
}

// ------------------------------
// แสดงรายการสิ่งของ (กรองตามหมวดหมู่)
// ------------------------------
function renderItems(category = "ทั้งหมด") {
    const list = document.getElementById("items-list");
    if (list) {
        list.innerHTML = "";
        const filteredItems = category === "ทั้งหมด" ? items : items.filter(item => item.category === category);
        
        if (filteredItems.length === 0) {
            list.innerHTML = "<p>ไม่พบรายการสิ่งของในหมวดหมู่นี้</p>";
        } else {
            filteredItems.forEach(item => {
                const div = document.createElement("div");
                div.className = "card";
                div.innerHTML = `
                    <h3>${item.name}</h3>
                    <p>หมวดหมู่: ${item.category}</p>
                    <p>${item.description}</p>
                    <button onclick="window.location.href='request.html?item=${item.id}'">ขอรับ</button>
                `;
                list.appendChild(div);
            });
        }
    }
}

// ------------------------------
// ฟอร์มขอรับของ
// ------------------------------
function setupRequestForm() {
    const form = document.getElementById("request-form");
    if (!form) return;

    // ดึงค่า item ID จาก URL
    const urlParams = new URLSearchParams(window.location.search);
    const selectedItemId = urlParams.get('item');
    const selectedItemsContainer = document.getElementById("selected-items");
    const itemToSelect = items.find(item => item.id == selectedItemId);

    if (itemToSelect) {
        // แสดงรายการของที่เลือกให้เห็นชัดเจน
        selectedItemsContainer.innerHTML = `
            <div class="selected-item">
                <span>ของที่เลือก: ${itemToSelect.name}</span>
                <p>หมวดหมู่: ${itemToSelect.category}</p>
                <p>รายละเอียด: ${itemToSelect.description}</p>
                <p>ติดต่อ: ${itemToSelect.contactName} (${itemToSelect.contactPhone})</p>
            </div>
        `;
        // เพิ่ม hidden input เพื่อส่งค่า item ID ไปกับฟอร์ม
        const hiddenInput = document.createElement("input");
        hiddenInput.type = "hidden";
        hiddenInput.name = "itemId";
        hiddenInput.value = itemToSelect.id;
        form.appendChild(hiddenInput);

        // แสดงแผนที่ปักหมุดตามตำแหน่งของที่เลือก
        setupMap([itemToSelect.lat, itemToSelect.lng], itemToSelect.name);

    } else {
        selectedItemsContainer.innerHTML = "<p>ไม่พบรายการที่เลือก</p>";
    }
    
    form.addEventListener("submit", e => {
        e.preventDefault();
        const itemId = form.querySelector('input[name="itemId"]').value;
        
        items = items.filter(i => i.id != itemId);

        saveItems();
        document.getElementById("form-msg").textContent = "✅ ส่งคำขอเรียบร้อยแล้ว! ขอบคุณครับ";
        form.reset();
        
        // ลบข้อมูลที่แสดงหลังจากส่งฟอร์มแล้ว
        selectedItemsContainer.innerHTML = "";
    });
}

// ------------------------------
// แผนที่แจกของ
// ------------------------------
function setupMap(coords, popupText) {
    const mapEl = document.getElementById("map");
    if (!mapEl) return;
    
    // Check if the map has already been initialized on the element
    if (mapEl.classList.contains('leaflet-container')) {
        mapEl._leaflet_id = null; // Reset the leaflet_id to force re-initialization
        mapEl.innerHTML = '';
    }

    const map = L.map("map").setView(coords, 15);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors"
    }).addTo(map);

    L.marker(coords).addTo(map)
        .bindPopup(`<b>${popupText}</b><br>ที่นี่`).openPopup();
}

// ------------------------------
// โพสต์สิ่งของใหม่
// ------------------------------
function setupPostForm() {
    const form = document.getElementById("post-form");
    if (!form) return;
    
    const postMap = L.map("post-map").setView([13.7563, 100.5018], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors"
    }).addTo(postMap);

    let marker = null;
    postMap.on("click", function (e) {
        if (marker) {
            postMap.removeLayer(marker);
        }
        marker = L.marker(e.latlng).addTo(postMap);
        marker.bindPopup("ตำแหน่งที่เลือก").openPopup();
        form.dataset.lat = e.latlng.lat;
        form.dataset.lng = e.latlng.lng;
    });

    form.addEventListener("submit", e => {
        e.preventDefault();
        const newItem = {
            id: items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1,
            name: document.getElementById("post-name").value,
            description: document.getElementById("post-description").value,
            contactName: document.getElementById("contact-name").value,
            contactPhone: document.getElementById("contact-phone").value,
            category: document.getElementById("category").value,
            lat: parseFloat(form.dataset.lat) || 13.75,
            lng: parseFloat(form.dataset.lng) || 100.5
        };
        items.push(newItem);
        saveItems();
        alert("✅ โพสต์สิ่งของเรียบร้อยแล้ว!");
        form.reset();
        if (marker) {
            postMap.removeLayer(marker);
        }
        renderItems();
    });
}

// ------------------------------
// โหลดเมื่อเปิดหน้า
// ------------------------------
document.addEventListener("DOMContentLoaded", () => {
    // แยกการทำงานตามหน้า HTML ที่กำลังเปิด
    if (document.getElementById('donation')) {
        renderCategories(); // แสดงปุ่มหมวดหมู่
        renderItems();      // แสดงรายการทั้งหมดตอนเริ่มต้น
    }
    
    if (document.getElementById('request-form-section')) {
        setupRequestForm();
    }
    
    if (document.getElementById('post-item')) {
        setupPostForm();
    }
});