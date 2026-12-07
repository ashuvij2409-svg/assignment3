// Products are stored in an array while the page is open.
let products = [
    { name: "Apple", price: 1.00 },
    { name: "Orange", price: 2.00 },
    { name: "Banana", price: 0.25 },
    { name: "Tomato", price: 0.50 },
    { name: "Grape", price: 4.00 }
];

let cart = [];

const newProductInput = document.getElementById("newProduct");
const adminProductSelect = document.getElementById("adminProduct");
const checkoutProductSelect = document.getElementById("checkoutProduct");
const productPriceInput = document.getElementById("productPrice");
const unitInput = document.getElementById("unit");
const receipt = document.getElementById("receipt");
const adminMessage = document.getElementById("adminMessage");
const checkoutMessage = document.getElementById("checkoutMessage");

// Update both drop-down menus from the products array.
function updateProductMenus() {
    adminProductSelect.innerHTML = '<option value="">Choose product</option>';
    checkoutProductSelect.innerHTML = '<option value="">Choose product</option>';

    products.forEach(function(product, index) {
        const adminOption = document.createElement("option");
        adminOption.value = index;
        adminOption.textContent = product.name;
        adminProductSelect.appendChild(adminOption);

        const checkoutOption = document.createElement("option");
        checkoutOption.value = index;
        const price = product.price === null ? "Price not set" : "$" + product.price.toFixed(2) + "/unit";
        checkoutOption.textContent = product.name + " " + price;
        checkoutProductSelect.appendChild(checkoutOption);
    });
}

// Add a product.
document.getElementById("addProductButton").addEventListener("click", function() {
    const name = newProductInput.value.trim();

    if (name === "") {
        adminMessage.textContent = "Please enter a product name.";
        return;
    }

    const exists = products.some(function(product) {
        return product.name.toLowerCase() === name.toLowerCase();
    });

    if (exists) {
        adminMessage.textContent = "This product already exists.";
        return;
    }

    products.push({ name: name, price: null });
    updateProductMenus();
    newProductInput.value = "";
    adminMessage.textContent = "Product added. Now add its price.";
});

// Set the selected product's price.
document.getElementById("setPriceButton").addEventListener("click", function() {
    const index = adminProductSelect.value;
    const price = Number(productPriceInput.value);

    if (index === "") {
        adminMessage.textContent = "Please select a product.";
        return;
    }

    if (productPriceInput.value === "" || !Number.isFinite(price) || price <= 0) {
        adminMessage.textContent = "Enter a price greater than zero.";
        return;
    }

    products[Number(index)].price = price;
    updateProductMenus();
    adminProductSelect.value = index;
    checkoutProductSelect.value = index;
    productPriceInput.value = "";
    adminMessage.textContent = "Price added successfully.";
});

// Number pad sets the quantity from 1 to 9.
document.querySelectorAll(".number-button").forEach(function(button) {
    button.addEventListener("click", function() {
        unitInput.value = button.dataset.number;
    });
});

// Add the selected product to the cart.
document.getElementById("addToCartButton").addEventListener("click", function() {
    const index = checkoutProductSelect.value;
    const quantity = Number(unitInput.value);

    if (index === "") {
        checkoutMessage.textContent = "Please select a product.";
        return;
    }

    const product = products[Number(index)];

    if (product.price === null) {
        checkoutMessage.textContent = "Please add a price for this product in Admin.";
        return;
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9) {
        checkoutMessage.textContent = "Choose a quantity from 1 to 9.";
        return;
    }

    const existingItem = cart.find(function(item) {
        return item.name === product.name;
    });

    if (existingItem) {
        if (existingItem.quantity + quantity > 9) {
            checkoutMessage.textContent = "Maximum quantity per product is 9.";
            return;
        }
        existingItem.quantity += quantity;
    } else {
        cart.push({ name: product.name, price: product.price, quantity: quantity });
    }

    unitInput.value = "1";
    checkoutMessage.textContent = "Added to cart.";
});

// Create a receipt after payment.
document.getElementById("payButton").addEventListener("click", function() {
    if (cart.length === 0) {
        checkoutMessage.textContent = "Please add a product before payment.";
        return;
    }

    const subtotal = cart.reduce(function(total, item) {
        return total + item.price * item.quantity;
    }, 0);

    const tax = subtotal * 0.05;
    const grandTotal = subtotal + tax;
    const now = new Date();

    let receiptHTML = '<div class="receipt-heading">Date: ' +
        now.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) +
        '<br>Time: ' + now.toLocaleTimeString() + '</div>';

    receiptHTML += '<table><thead><tr><th>Product</th><th>$/unit</th><th>Unit(s)</th><th>Price</th></tr></thead><tbody>';

    cart.forEach(function(item) {
        const itemTotal = item.price * item.quantity;
        receiptHTML += '<tr><td>' + item.name + '</td><td>' + item.price.toFixed(2) +
            '</td><td>' + item.quantity + '</td><td>' + itemTotal.toFixed(2) + '</td></tr>';
    });

    receiptHTML += '</tbody></table>';
    receiptHTML += '<div class="receipt-summary">Total Price: ' + subtotal.toFixed(2) + '</div>';
    receiptHTML += '<div class="receipt-summary">Taxes: ' + tax.toFixed(2) + '</div>';
    receiptHTML += '<div class="receipt-summary">Amount Due: ' + grandTotal.toFixed(2) + '</div>';

    receipt.innerHTML = receiptHTML;
    checkoutMessage.textContent = "Payment complete.";
});

// Start a new transaction and remove the old receipt.
document.getElementById("newTransactionButton").addEventListener("click", function() {
    cart = [];
    unitInput.value = "1";
    checkoutProductSelect.value = "";
    receipt.innerHTML = '<p class="empty">Your receipt will appear here after payment.</p>';
    checkoutMessage.textContent = "New transaction started.";
});

updateProductMenus();
