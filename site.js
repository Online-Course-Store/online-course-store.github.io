'use strict';

const site = JSON.parse(document.getElementById('site-data').textContent);
const status = document.getElementById('cart-status');
const count = document.getElementById('cart-count');
const cartItems = document.getElementById('cart-items');
const checkout = document.getElementById('checkout');

function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem(site.key));
        return Array.isArray(saved)
            ? [...new Set(saved.map(String))].filter(id => Object.hasOwn(site.products, id))
            : [];
    } catch {
        return [];
    }
}

let cart = loadCart();

function saveCart(next) {
    try {
        localStorage.setItem(site.key, JSON.stringify(next));
    } catch {
        status.textContent = 'Your browser could not save the cart. Allow site storage and try again.';
        return false;
    }
    cart = next;
    renderCart();
    return true;
}

function renderCart() {
    count.textContent = cart.length ? `(${cart.length})` : '';
    if (!cartItems) return;

    cartItems.replaceChildren();
    checkout.disabled = cart.length === 0;
    if (cart.length === 0) {
        cartItems.textContent = 'Your cart is empty.';
        return;
    }

    for (const id of cart) {
        const product = site.products[id];
        const row = document.createElement('div');
        row.className = 'cart-row';
        const name = document.createElement('a');
        name.href = product.href;
        name.textContent = product.name;
        const price = document.createElement('strong');
        price.textContent = product.price;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = 'Remove';
        remove.setAttribute('aria-label', 'Remove ' + product.name);
        remove.addEventListener('click', () => {
            if (saveCart(cart.filter(item => item !== id))) status.textContent = product.name + ' was removed from your cart.';
        });
        row.append(name, price, remove);
        cartItems.append(row);
    }
}

document.querySelectorAll('[data-add]').forEach(button => {
    button.addEventListener('click', () => {
        const id = button.dataset.add;
        cart = loadCart();
        if (cart.includes(id)) {
            status.textContent = 'This course is already in your cart.';
        } else if (Object.hasOwn(site.products, id) && saveCart([...cart, id])) {
            status.textContent = 'Added ' + site.products[id].name + ' to your cart.';
        }
    });
});

checkout?.addEventListener('click', () => {
    cart = loadCart();
    if (cart.length) {
        const url = new URL(site.checkout);
        url.searchParams.delete('id');
        url.searchParams.set('ids', cart.join(','));
        window.location.assign(url.href);
    } else {
        renderCart();
    }
});

window.addEventListener('storage', () => {
    cart = loadCart();
    renderCart();
});
renderCart();
