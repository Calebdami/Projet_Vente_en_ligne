const listDesserts = document.querySelector(".menu_dessert");
const listCommandes = document.querySelector(".menu_commands");
const searchInput = document.getElementById("search");
const selectCategory = document.getElementById("category");
const cartBox = document.querySelector(".hidden");
const totalPriceEl = document.querySelector(".info2");
const countEl = document.querySelector(".nombre_commandes");
const cartTitle = document.querySelector(".card_0");
const confirmOrderBtn = document.querySelector(".info4");

let products = [];
let cart = {};
const STORAGE_KEY = "my_cart";

//ma fonction pour enregistrer les commandes a chaque fois au besoin
function saveCart() {
    const cartString = JSON.stringify(cart);
    localStorage.setItem(STORAGE_KEY, cartString);
}

//fonction pour a chaque fois transformer les commandes enregistres qui sont sous format JSON en format JS avant de les utiliser 
function loadCart() {
    const savedCart = localStorage.getItem(STORAGE_KEY);
    if (savedCart !== null) {
        cart = JSON.parse(savedCart);
    } else {
        cart = {};
    }
}

//Fonction pour appreter le lien et rendre ses donnees manipulables
async function loadProducts() {
    const response = await fetch("./data.json");
    const data = await response.json();
    products = data;
    loadCart();
    initCategories(products);
    renderProducts(products);
    renderCart();
}

loadProducts();

//Filtrage par categorie
function initCategories(data) {
    selectCategory.innerHTML = "";

    const optionAll = document.createElement("option");
    optionAll.value = "all";
    optionAll.textContent = "Dishes by categories";
    selectCategory.appendChild(optionAll);

    const categories = [];

    for (let i = 0; i < data.length; i++) {
        const category = data[i].category;
        let exists = false;

        for (let j = 0; j < categories.length; j++) { if (categories[j] === category) { exists = true } }
        if (exists === false) { categories.push(category) }
    }

    for (let k = 0; k < categories.length; k++) {
        const opt = document.createElement("option");
        opt.value = categories[k];
        opt.textContent = categories[k];
        selectCategory.appendChild(opt);
    }
}

//Fonction pour afficher toutes les nourritures sur le site, chaque nourriture etant dans une div
//Elle organise aussi la div correctement
function renderProducts(data) {
    listDesserts.innerHTML = "";

    for (let i = 0; i < data.length; i++) {
        const product = data[i];
        const div = document.createElement("div");
        div.className = "le_dessert";
        div.innerHTML =
            '<img src="' + product.image.desktop + '" class="image">' +
            '<button class="add_to_cart"> <svg class="mySvg" xmlns="http://www.w3.org/2000/svg" width="21" height="20" fill="none" viewBox="0 0 21 20"><g fill="#C73B0F" clip-path="url(#a)"><path d="M6.583 18.75a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5ZM15.334 18.75a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5ZM3.446 1.752a.625.625 0 0 0-.613-.502h-2.5V2.5h1.988l2.4 11.998a.625.625 0 0 0 .612.502h11.25v-1.25H5.847l-.5-2.5h11.238a.625.625 0 0 0 .61-.49l1.417-6.385h-1.28L16.083 10H5.096l-1.65-8.248Z"/><path d="M11.584 3.75v-2.5h-1.25v2.5h-2.5V5h2.5v2.5h1.25V5h2.5V3.75h-2.5Z"/></g><defs><clipPath id="a"><path fill="#fff" d="M.333 0h20v20h-20z"/></clipPath></defs></svg> Add to Cart</button>' +
            '<p class="category">' + product.category + '</p>' +
            '<h2 class="name">' + product.name + '</h2>' +
            '<p class="price">$' + product.price + '</p>';
        listDesserts.appendChild(div);
        changeSpan(div, product);
    }
}

//Ma fonction qui modifie le comportement de la span uniquement quand on clique sur elle 
function changeSpan(div, product) {
    const button = div.querySelector(".add_to_cart");
    const image = div.querySelector(".image");
    if (cart[product.name] === undefined) {
        button.className = "add_to_cart";
        button.textContent = "Add to Cart";
        image.classList.remove("image_clic_span");
    } else {
        button.className = "add_to_cart add_to_cart_au_clic";
        button.innerHTML =
            '<p class="diminuer">-</p>' +
            '<span class="nombre">' + cart[product.name].quantity + '</span>' +
            '<p class="augmenter">+</p>';

        image.classList.add("image_clic_span");
    }
}

//tous les comportements 
listDesserts.addEventListener("click", function (event) {
    const card = event.target.closest(".le_dessert");
    if (card === null) return;
    const name = card.querySelector(".name").textContent;
    let product = null;
    console.log(products);

    for (let i = 0; i < products.length; i++) { if (products[i].name === name) { product = products[i] } }

    if (event.target.classList.contains("add_to_cart")) { addToCart(product) }

    if (event.target.classList.contains("augmenter")) { updateQuantity(product.name, 1) }

    if (event.target.classList.contains("diminuer")) { updateQuantity(product.name, -1) }

    changeSpan(card, product);
});

function addToCart(product) {
    if (cart[product.name] === undefined) {
        cart[product.name] = {
            name: product.name,
            price: product.price,
            image: product.image.desktop,
            quantity: 1
        };
    }
    saveCart();
    renderCart();
}

function updateQuantity(name, value) {
    cart[name].quantity = cart[name].quantity + value;

    if (cart[name].quantity <= 0) {
        delete cart[name];
    }
    saveCart();
    renderCart();
}

function renderCart() {
    listCommandes.innerHTML = "";

    let total = 0;
    let count = 0;

    for (const key in cart) {
        const item = cart[key];

        total = total + item.price * item.quantity;
        count = count + item.quantity;

        listCommandes.innerHTML +=
            '<div class="one_command">' +
            '<h3 class="ch3">' + item.name + '</h3>' +
            '<p class="cp1">' + item.quantity + 'x</p>' +
            '<p class="cp2">@ $' + item.price + '</p>' +
            '<p class="cp3">$' + (item.price * item.quantity) + '</p>' +
            '<p class="cp4" data-name="' + item.name + '">❌</p>' +
            '</div>';
    }

    totalPriceEl.textContent = "$" + total;
    countEl.textContent = "(" + count + ")";

    if (count > 0) {
        cartBox.classList.remove("hidden");
        cartBox.classList.add("infos");
        listCommandes.classList.remove("menu_commands");
        listCommandes.classList.add("menu_commands_n");
    } else {
        cartBox.classList.add("hidden");
        cartBox.classList.remove("infos");
        listCommandes.classList.add("menu_commands");
        listCommandes.classList.remove("menu_commands_n");
    }
}

listCommandes.addEventListener("click", function (event) {
    if (event.target.classList.contains("cp4")) {
        const name = event.target.getAttribute("data-name");
        delete cart[name];
        saveCart();
        renderCart();
        renderProducts(products);
    }
});

function applyFilters() {
    const text = searchInput.value.toLowerCase();
    const category = selectCategory.value;
    const filtered = [];

    for (let i = 0; i < products.length; i++) {
        const product = products[i];
        const nameOk = product.name.toLowerCase().indexOf(text) !== -1;
        const categoryOk = category === "all" || product.category === category;

        if (nameOk && categoryOk) {
            filtered.push(product);
        }
    }

    renderProducts(filtered);
}

//Ma div de la modale
function showOrderModal() {
    document.body.classList.add("blur");

    const overlay = document.createElement("div");
    overlay.className = "overlay";

    const modal = document.createElement("div");
    modal.className = "order_modal";

    const confirm = document.createElement("div");
    confirm.className = 'svg_confirmed';
    confirm.innerHTML = `<svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M21 32.121L13.5 24.6195L15.6195 22.5L21 27.879L32.3775 16.5L34.5 18.6225L21 32.121Z" fill="#1EA575"/>
<path d="M24 3C19.8466 3 15.7865 4.23163 12.333 6.53914C8.8796 8.84665 6.18798 12.1264 4.59854 15.9636C3.0091 19.8009 2.59323 24.0233 3.40352 28.0969C4.21381 32.1705 6.21386 35.9123 9.15077 38.8492C12.0877 41.7861 15.8295 43.7862 19.9031 44.5965C23.9767 45.4068 28.1991 44.9909 32.0364 43.4015C35.8736 41.812 39.1534 39.1204 41.4609 35.667C43.7684 32.2135 45 28.1534 45 24C45 18.4305 42.7875 13.089 38.8493 9.15076C34.911 5.21249 29.5696 3 24 3ZM24 42C20.4399 42 16.9598 40.9443 13.9997 38.9665C11.0397 36.9886 8.73256 34.1774 7.37018 30.8883C6.0078 27.5992 5.65134 23.98 6.34587 20.4884C7.04041 16.9967 8.75474 13.7894 11.2721 11.2721C13.7894 8.75473 16.9967 7.0404 20.4884 6.34587C23.98 5.65133 27.5992 6.00779 30.8883 7.37017C34.1774 8.73255 36.9886 11.0397 38.9665 13.9997C40.9443 16.9598 42 20.4399 42 24C42 28.7739 40.1036 33.3523 36.7279 36.7279C33.3523 40.1036 28.7739 42 24 42Z" fill="#1EA575"/>
</svg>
`;
    const title = document.createElement("h2");
    title.textContent = "Votre commande";

    modal.appendChild(confirm);
    modal.appendChild(title);

    for (const key in cart) {
        const item = cart[key];

        const row = document.createElement("div");
        row.className = "order_item";

        const imgDiv = document.createElement("div");
        imgDiv.className = "imgDiv";

        const img = document.createElement("img");
        img.src = item.image;
        img.className = "order_img";

        const name = document.createElement("p");
        name.className = 'c1';
        name.textContent = item.name;

        const qty = document.createElement("p");
        qty.className = 'c2';
        qty.textContent = item.quantity + 'x';

        const prc = document.createElement("p");
        prc.className = 'c3';
        prc.textContent = '@ $ ' + item.price;

        const tprc = document.createElement("p");
        tprc.className = 'c4';
        tprc.textContent = '$ ' + item.quantity * item.price;

        imgDiv.appendChild(img)
        row.appendChild(imgDiv);
        row.appendChild(name);
        row.appendChild(qty);
        row.appendChild(prc);
        row.appendChild(tprc);

        modal.appendChild(row);
    }

    const newOrderBtn = document.createElement("button");
    newOrderBtn.textContent = "Start new order";
    newOrderBtn.className = "new_order_btn";

    modal.appendChild(newOrderBtn);

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    newOrderBtn.addEventListener("click", function () {
        resetAll(overlay);
    });
}

//Mon boutton pour confirmer mes achats
confirmOrderBtn.addEventListener("click", function () {
    if (Object.keys(cart).length === 0) return;
    showOrderModal();
});

//Ma fonction pour retirer la div de validation de/des achats
function resetAll(overlay) {
    cart = {};
    localStorage.removeItem(STORAGE_KEY);
    renderCart();
    renderProducts(products);
    document.body.removeChild(overlay);
    document.body.classList.remove("blur");
}

//Pour filter dans les barres de filtres suivant le nom ou les categories
searchInput.addEventListener("input", applyFilters);
selectCategory.addEventListener("change", applyFilters);