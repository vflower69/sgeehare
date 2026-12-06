// SUGi Hair, shopping cart.
//
// Shared by every page. It adds the bag button to the header, runs the
// slide-out cart, and sends the order to the checkout Worker. Products and
// prices come from assets/products.js.
//
// On a product page, a button like
//     <button type="button" data-add-to-cart="styling-paste">Add to cart</button>
// adds that product, and <p data-price="styling-paste"></p> shows its price.
(function () {
    var SHOP = window.SUGI_SHOP;
    if (!SHOP || !SHOP.products) return;

    var STORAGE_KEY = "sugi-cart-v1";
    var MAX_QTY = 10;
    var items = load(); // [{ id, qty }]

    // ---------- storage ----------

    function load() {
        try {
            var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            if (!Array.isArray(raw)) return [];
            return raw.filter(function (it) {
                return it && SHOP.products[it.id] && it.qty > 0;
            }).map(function (it) {
                return { id: it.id, qty: Math.min(MAX_QTY, Math.floor(it.qty)) };
            });
        } catch (e) {
            return [];
        }
    }

    function save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch (e) { /* private window: the cart still works until the page closes */ }
    }

    // ---------- helpers ----------

    function money(cents) {
        try {
            return new Intl.NumberFormat("en-US", {
                style: "currency", currency: SHOP.currency || "USD"
            }).format(cents / 100);
        } catch (e) {
            return "$" + (cents / 100).toFixed(2);
        }
    }

    function count() {
        return items.reduce(function (n, it) { return n + it.qty; }, 0);
    }

    function subtotal() {
        return items.reduce(function (sum, it) {
            return sum + SHOP.products[it.id].price * it.qty;
        }, 0);
    }

    function find(id) {
        for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
        return null;
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // ---------- header button ----------

    var header = document.querySelector(".header");
    var bagButton = el("button", "cart-button");
    bagButton.type = "button";
    bagButton.innerHTML =
        '<svg class="cart-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' +
        '<path d="M5 8h14l-1 12H6L5 8z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>' +
        '</svg><span class="cart-count" aria-hidden="true"></span>';
    if (header) header.appendChild(bagButton);

    var countBadge = bagButton.querySelector(".cart-count");

    // ---------- cart drawer ----------

    var drawer = document.createElement("dialog");
    drawer.className = "cart-drawer";
    drawer.setAttribute("aria-labelledby", "cart-title");
    drawer.innerHTML =
        '<div class="cart-panel">' +
        '  <div class="cart-head">' +
        '    <h2 id="cart-title" class="gold-text">Your bag</h2>' +
        '    <button class="cart-close" type="button" data-close-cart>Close</button>' +
        '  </div>' +
        '  <div class="cart-checkout-view" hidden>' +
        '    <button class="cart-back" type="button">&larr; Back to bag</button>' +
        '    <div id="checkout-form"></div>' +
        '  </div>' +
        '  <p class="cart-empty">Your bag is empty.</p>' +
        '  <ul class="cart-lines"></ul>' +
        '  <div class="cart-foot">' +
        '    <p class="cart-subtotal"><span>Subtotal</span><span class="cart-subtotal-amount"></span></p>' +
        '    <p class="cart-note">Shipping and taxes are calculated at checkout.</p>' +
        '    <button class="gold-button cart-checkout" type="button">Checkout</button>' +
        '    <p class="cart-error" role="alert"></p>' +
        '  </div>' +
        '</div>';
    document.body.appendChild(drawer);

    var linesEl = drawer.querySelector(".cart-lines");
    var emptyEl = drawer.querySelector(".cart-empty");
    var footEl = drawer.querySelector(".cart-foot");
    var subtotalEl = drawer.querySelector(".cart-subtotal-amount");
    var checkoutBtn = drawer.querySelector(".cart-checkout");
    var errorEl = drawer.querySelector(".cart-error");
    var checkoutView = drawer.querySelector(".cart-checkout-view");
    var backBtn = drawer.querySelector(".cart-back");
    var checkoutForm = null; // the mounted Stripe form, if any
    var lastFocus = null;

    function openCart() {
        if (typeof drawer.showModal !== "function") return;
        if (!drawer.open) {
            lastFocus = document.activeElement;
            drawer.showModal();
            document.body.classList.add("modal-open");
        }
    }

    function closeCart() {
        if (drawer.open) drawer.close();
    }

    drawer.addEventListener("close", function () {
        showBag();
        document.body.classList.remove("modal-open");
        errorEl.textContent = "";
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    });

    drawer.addEventListener("click", function (event) {
        if (event.target === drawer || event.target.hasAttribute("data-close-cart")) {
            closeCart();
        }
    });

    bagButton.addEventListener("click", openCart);

    // ---------- rendering ----------

    function render() {
        var n = count();
        countBadge.textContent = n > 0 ? String(n) : "";
        countBadge.hidden = n === 0;
        bagButton.setAttribute("aria-label",
            n === 0 ? "Open bag, empty" : "Open bag, " + n + (n === 1 ? " item" : " items"));

        linesEl.textContent = "";
        items.forEach(function (it) {
            var p = SHOP.products[it.id];
            var li = el("li", "cart-line");

            var img = el("img", "cart-thumb");
            img.src = p.image;
            img.alt = "";
            img.onerror = function () { img.style.visibility = "hidden"; };
            li.appendChild(img);

            var info = el("div", "cart-info");
            info.appendChild(el("p", "cart-name", p.name));
            info.appendChild(el("p", "cart-unit", money(p.price)));

            var qty = el("div", "cart-qty");
            var minus = el("button", "", "−");
            minus.type = "button";
            minus.setAttribute("aria-label", "Fewer " + p.name);
            minus.setAttribute("data-step", "-1");
            minus.setAttribute("data-id", it.id);
            var num = el("span", "cart-qty-num", String(it.qty));
            num.setAttribute("aria-live", "polite");
            var plus = el("button", "", "+");
            plus.type = "button";
            plus.setAttribute("aria-label", "More " + p.name);
            plus.setAttribute("data-step", "1");
            plus.setAttribute("data-id", it.id);
            plus.disabled = it.qty >= MAX_QTY;
            qty.appendChild(minus); qty.appendChild(num); qty.appendChild(plus);
            info.appendChild(qty);
            li.appendChild(info);

            var side = el("div", "cart-side");
            side.appendChild(el("p", "cart-line-total", money(p.price * it.qty)));
            var remove = el("button", "cart-remove", "Remove");
            remove.type = "button";
            remove.setAttribute("data-remove", it.id);
            remove.setAttribute("aria-label", "Remove " + p.name);
            side.appendChild(remove);
            li.appendChild(side);

            linesEl.appendChild(li);
        });

        var paying = !checkoutView.hidden;
        var empty = items.length === 0;
        emptyEl.hidden = !empty || paying;
        footEl.hidden = empty || paying;
        linesEl.hidden = empty || paying;
        subtotalEl.textContent = money(subtotal());
    }

    function changed() {
        save();
        render();
    }

    // ---------- actions ----------

    function add(id) {
        if (!SHOP.products[id]) return;
        var line = find(id);
        if (line) {
            line.qty = Math.min(MAX_QTY, line.qty + 1);
        } else {
            items.push({ id: id, qty: 1 });
        }
        changed();
    }

    function setQty(id, qty) {
        var line = find(id);
        if (!line) return;
        if (qty <= 0) {
            items = items.filter(function (it) { return it.id !== id; });
        } else {
            line.qty = Math.min(MAX_QTY, qty);
        }
        changed();
    }

    linesEl.addEventListener("click", function (event) {
        var t = event.target.closest("button");
        if (!t) return;
        errorEl.textContent = "";
        if (t.hasAttribute("data-remove")) {
            setQty(t.getAttribute("data-remove"), 0);
            return;
        }
        var id = t.getAttribute("data-id");
        var step = parseInt(t.getAttribute("data-step"), 10);
        if (id && step) {
            var line = find(id);
            if (line) setQty(id, line.qty + step);
            // keep keyboard focus inside the list after it re-renders
            var again = linesEl.querySelector('[data-id="' + id + '"][data-step="' + step + '"]');
            if (again && !again.disabled) again.focus();
        }
    });

    document.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-add-to-cart]");
        if (!btn) return;
        add(btn.getAttribute("data-add-to-cart"));
        openCart();
    });

    // Fill in prices on product pages from the product list.
    Array.prototype.forEach.call(document.querySelectorAll("[data-price]"), function (node) {
        var p = SHOP.products[node.getAttribute("data-price")];
        if (p) node.textContent = money(p.price);
    });

    // ---------- checkout ----------

    function fail(message) {
        errorEl.textContent = message;
        checkoutBtn.disabled = false;
        checkoutBtn.textContent = "Checkout";
    }

    // Stripe's look for the embedded form (set in Checkout Studio).
    var APPEARANCE = {
        theme: "stripe",
        labels: "auto",
        inputs: "spaced",
        variables: {
            borderRadius: "4px",
            colorBackground: "#ffffff",
            colorDanger: "#df1b41",
            colorPrimary: "#0570de",
            colorSuccess: "#00c853",
            colorText: "#30313d",
            fontFamily: "default",
            fontSizeBase: "16px",
            spacingUnit: "4px"
        }
    };

    function showBag() {
        checkoutView.hidden = true;
        drawer.classList.remove("is-paying");
        var mount = document.getElementById("checkout-form");
        if (mount) mount.textContent = "";
        checkoutForm = null;
        checkoutBtn.disabled = false;
        checkoutBtn.textContent = "Checkout";
        render();
    }

    backBtn.addEventListener("click", showBag);

    // Shows Stripe's embedded payment form inside the bag panel.
    function showPaymentForm(secret) {
        if (typeof window.Stripe !== "function") {
            fail("We couldn't load the payment form. Please refresh and try again.");
            return;
        }

        var stripe = window.Stripe(SHOP.publishableKey);
        var checkout = stripe.initCheckoutFormSdk({
            clientSecret: Promise.resolve(secret),
            appearance: APPEARANCE
        });

        checkoutView.hidden = false;
        drawer.classList.add("is-paying");
        render();

        checkoutForm = checkout.createForm({ layout: "expanded" });
        checkoutForm.mount("#checkout-form");

        checkout.loadActions().then(function (result) {
            if (result.type === "success") {
                checkoutForm.on("confirm", function (event) {
                    Promise.resolve(result.actions.confirm({ formConfirmEvent: event }))
                        .catch(function (error) {
                            console.error("Payment confirmation error:", error);
                        });
                });
            }
        });
    }

    checkoutBtn.addEventListener("click", function () {
        errorEl.textContent = "";
        if (items.length === 0) return;

        if (!SHOP.checkoutUrl || !SHOP.publishableKey) {
            fail("Checkout isn't open yet. Please check back soon.");
            return;
        }

        checkoutBtn.disabled = true;
        checkoutBtn.textContent = "One moment\u2026";

        fetch(SHOP.checkoutUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({
                items: items.map(function (it) { return { id: it.id, qty: it.qty }; })
            })
        })
            .then(function (response) {
                return response.json().catch(function () { return {}; }).then(function (data) {
                    if (response.ok && data && typeof data.client_secret === "string") {
                        showPaymentForm(data.client_secret);
                        return;
                    }
                    fail(data && data.error
                        ? data.error
                        : "We couldn't start checkout. Please try again in a moment.");
                });
            })
            .catch(function () {
                fail("We couldn't reach checkout. Check your connection and try again.");
            });
    });

    // Keep several open tabs in step, and the bag fresh after Back/Forward.
    window.addEventListener("storage", function (event) {
        if (event.key === STORAGE_KEY) {
            items = load();
            render();
        }
    });

    window.addEventListener("pageshow", function (event) {
        if (event.persisted) {
            items = load();
            render();
            checkoutBtn.disabled = false;
            checkoutBtn.textContent = "Checkout";
        }
    });

    render();
})();
