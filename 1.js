let cart = [];

// Google Apps Script URL
const GOOGLE_SCRIPT_URL = "GOOGLE_SCRIPT_URL";

function addToCart(name, price) {
    const existing = cart.find(item => item.name === name);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    renderCart();
}

function changeQuantity(name, amount) {
    const item = cart.find(item => item.name === name);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(product => product.name !== name);
    }

    renderCart();
}

function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    renderCart();
}

function renderCart() {
    const cartItems = document.getElementById("cartItems");
    const totalElement = document.getElementById("total");
    const cartCount = document.getElementById("cartCount");

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty">Себет азырынча бош.</p>';
    }

    let total = 0;
    let totalQuantity = 0;

    cart.forEach(item => {
        const sum = item.price * item.quantity;
        total += sum;
        totalQuantity += item.quantity;

        const div = document.createElement("div");
        div.className = "cart-item";

        const info = document.createElement("div");
        info.className = "cart-item-info";
        info.textContent = `${item.name} — ${item.price} сом`;

        const quantity = document.createElement("div");
        quantity.className = "quantity";

        const minus = document.createElement("button");
        minus.textContent = "−";
        minus.addEventListener("click", () => {
            changeQuantity(item.name, -1);
        });

        const count = document.createElement("span");
        count.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.addEventListener("click", () => {
            changeQuantity(item.name, 1);
        });

        const subtotal = document.createElement("strong");
        subtotal.textContent = `${sum} сом`;

        const remove = document.createElement("button");
        remove.textContent = "Өчүрүү";
        remove.className = "remove-btn";
        remove.addEventListener("click", () => {
            removeFromCart(item.name);
        });

        quantity.append(minus, count, plus);

        div.append(info, quantity, subtotal, remove);
        cartItems.appendChild(div);
    });

    totalElement.textContent = total;

    // ҮСТҮНКҮ СЕБЕТТЕ ТОВАРЛАРДЫН САНЫ
    if (cartCount) {
        cartCount.textContent = totalQuantity;
    }
}

// Google Sheets'ке маалымат жөнөтүү
async function sendToGoogleSheets(data) {
    if (
        GOOGLE_SCRIPT_URL === "GOOGLE_SCRIPT_URL" ||
        !GOOGLE_SCRIPT_URL.startsWith("https://script.google.com/")
    ) {
        throw new Error("Google Sheets байланышы азырынча орнотула элек.");
    }

    const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error("Заказ жөнөтүлгөн жок. Кайра аракет кылыңыз.");
    }

    const result = await response.json();

    if (!result.success) {
        throw new Error(result.message || "Заказ кабыл алынган жок.");
    }

    return result;
}

// Товарларга заказ берүү
document.getElementById("orderForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    if (cart.length === 0) {
        alert("Алгач себетчеге товар кошуңуз!");
        return;
    }

    const button = this.querySelector('button[type="submit"]');

    const order = {
        type: "Товарлар",
        name: document.getElementById("customerName").value.trim(),
        phone: document.getElementById("customerPhone").value.trim(),
        floor: document.getElementById("floor").value,
        room: document.getElementById("room").value.trim(),
        comment: document.getElementById("comment").value.trim(),
        products: cart.map(item => ({...item})),
        total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    };

    if (!order.name || !order.phone || !order.floor || !order.room) {
        alert("Бардык керектүү маалыматтарды толтуруңуз!");
        return;
    }

    button.disabled = true;
    button.textContent = "Жөнөтүлүүдө...";

    try {
        await sendToGoogleSheets(order);

        alert("Заказыңыз ийгиликтүү кабыл алынды!");

        cart = [];
        renderCart();
        this.reset();

    } catch (error) {
        alert(error.message);
    } finally {
        button.disabled = false;
        button.textContent = "Заказды жөнөтүү";
    }
});

// Реферат жана конспект заказдары
document.getElementById("serviceForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const button = this.querySelector('button[type="submit"]');

    const order = {
        type: document.getElementById("serviceType").value,
        topic: document.getElementById("serviceTopic").value.trim(),
        name: document.getElementById("serviceName").value.trim(),
        phone: document.getElementById("servicePhone").value.trim(),
        total: "Телефон аркылуу келишим"
    };

    button.disabled = true;
    button.textContent = "Жөнөтүлүүдө...";

    try {
        await sendToGoogleSheets(order);

        alert("Заказыңыз кабыл алынды! Баасы телефон аркылуу макулдашылат.");
        this.reset();

    } catch (error) {
        alert(error.message);
    } finally {
        button.disabled = false;
        button.textContent = "Заказ жөнөтүү";
    }
});

renderCart();
// Себетти ачуу жана жабуу
const cartToggle = document.getElementById("cartToggle");
const cartSection = document.getElementById("cart");

cartToggle.addEventListener("click", function(e) {
    e.preventDefault();

    cartSection.classList.toggle("show");

    if (cartSection.classList.contains("show")) {
        cartSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
});