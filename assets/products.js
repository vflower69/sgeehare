// SUGi Hair, product list and shop settings.
//
// This is the ONLY place on the website where prices live. Prices are in
// cents (3800 = $38.00). The same ids and prices must also appear in
// worker/index.js, which is what Stripe actually charges.
//
// To make a product sellable: add it here, add an "Add to cart" button with
// data-add-to-cart="<id>" on its page, and add it to worker/index.js.
window.SUGI_SHOP = {

    // Paste your deployed Cloudflare Worker address here (see SETUP.md),
    // for example "https://sugi-checkout.yourname.workers.dev/checkout".
    // While this is empty the cart works, but Checkout says it isn't open yet.
    checkoutUrl: "https://sugi-checkout.emilyli889.workers.dev/checkout",

    // Your Stripe PUBLISHABLE key (starts with pk_test_ or pk_live_). This one is
    // safe to put on the website. Never put a secret (sk_) or restricted (rk_) key here.
    publishableKey: "pk_test_51UfplFHcHuWiWYNQLAaQrou5ebHtqfUzCyElntg5sNjqpGnkgf7JbQkX5uEGla2hpqXiIOCrMmJT1XsBcLaVxfuA00ad9dHiZb",

    currency: "USD",

    products: {
        "silk-elixir": {
            name: "SUGi Silk Elixir",
            price: 6800,
            image: "images/sugi-silk-elixir.jpg"
        },
        "imperial-oil": {
            name: "SUGi Imperial Oil",
            price: 5800,
            image: "images/sugi-imperial-oil.jpg"
        },
        "cashmere-masque": {
            name: "SUGi Cashmere Masque",
            price: 6400,
            image: "images/sugi-cashmere-masque.jpg"
        },
        "silk-shampoo": {
            name: "SUGi Silk Shampoo",
            price: 3800,
            image: "images/sugi-silk-shampoo.jpg"
        },
        "silk-conditioner": {
            name: "SUGi Silk Conditioner",
            price: 4200,
            image: "images/sugi-silk-conditioner.jpg"
        },
        "purple-toning-shampoo": {
            name: "SUGi Purple Toning Shampoo",
            price: 3600,
            image: "images/sugi-purple-toning-shampoo.png"
        },
        "purple-toning-conditioner": {
            name: "SUGi Purple Toning Conditioner",
            price: 4000,
            image: "images/sugi-purple-toning-conditioner.png"
        },
        "tea-jadeite-green": {
            name: "SUGi Jadeite Green Hair Color",
            price: 3200,
            image: "images/tea-jadeite-green.png"
        },
        "tea-milk-tea-brown": {
            name: "SUGi Milk Tea Brown Hair Color",
            price: 3200,
            image: "images/tea-milk-tea-brown.png"
        },
        "temple-azure-dragon-blue": {
            name: "SUGi Azure Dragon Blue Hair Color",
            price: 3200,
            image: "images/temple-azure-dragon-blue.png"
        },
        "temple-deep-ink-black": {
            name: "SUGi Deep Ink Black Hair Color",
            price: 3200,
            image: "images/temple-deep-ink-black.png"
        },
        "fivecolor-honey-peach-pink": {
            name: "SUGi Honey Peach Pink Hair Color",
            price: 3200,
            image: "images/fivecolor-honey-peach-pink.png"
        },
        "fivecolor-citrus-peel-orange": {
            name: "SUGi Citrus Peel Orange Hair Color",
            price: 3200,
            image: "images/fivecolor-citrus-peel-orange.png"
        },
        "fivecolor-amber-yellow": {
            name: "SUGi Amber Yellow Hair Color",
            price: 3200,
            image: "images/fivecolor-amber-yellow.png"
        },
        "fivecolor-taro-lavender": {
            name: "SUGi Taro Lavender Hair Color",
            price: 3200,
            image: "images/fivecolor-taro-lavender.png"
        },
        "fivecolor-agate-red": {
            name: "SUGi Agate Red Hair Color",
            price: 3200,
            image: "images/fivecolor-agate-red.png"
        },
        "styling-paste": {
            name: "莫桑山铜 Moissanite Orichalcum Styling Paste",
            price: 3400,
            image: "images/sugi-styling-paste.jpg"
        }
    }
};
