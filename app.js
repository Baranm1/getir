const API_URL = "https://dummyjson.com/products?limit=20";
const FAVORITES_KEY = "smartshop_favorites";

const productList = document.getElementById("productList");
const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");
const sortSelect = document.getElementById("sortSelect");
const favFilterBtn = document.getElementById("favFilterBtn");
const message = document.getElementById("message");
const refreshBtn = document.getElementById("refreshBtn");

const detailView = document.getElementById("detailView");
const productDetail = document.getElementById("productDetail");
const backBtn = document.getElementById("backBtn");

const connectionStatus = document.getElementById("connectionStatus");
const installBtn = document.getElementById("installBtn");
const themeBtn = document.getElementById("themeBtn");

let products = [];
let favoriteIds = loadFavorites();
let showOnlyFavorites = false;
let deferredPrompt = null;

// Kategori ve ürün metinleri için Türkçe sözlük
const CATEGORY_TR = {
    beauty: "Kozmetik & Bakım",
    fragrances: "Parfüm",
    furniture: "Mobilya",
    groceries: "Market Ürünleri",
    "home-decoration": "Ev Dekorasyonu",
    "kitchen-accessories": "Mutfak Gereçleri",
    laptops: "Dizüstü Bilgisayar",
    "mens-shirts": "Erkek Gömlek",
    "mens-shoes": "Erkek Ayakkabı",
    "mens-watches": "Erkek Saat",
    "mobile-accessories": "Telefon Aksesuarları",
    smartphones: "Akıllı Telefon",
    "sports-accessories": "Spor Malzemeleri",
    sunglasses: "Güneş Gözlüğü",
    tablets: "Tablet",
    tops: "Üst Giyim",
    "womens-bags": "Kadın Çanta",
    "womens-dresses": "Kadın Elbise",
    "womens-jewellery": "Takı & Mücevher",
    "womens-shoes": "Kadın Ayakkabı",
    "womens-watches": "Kadın Saat"
};

const PRODUCT_TR = {
    1: {
        title: "Essence Maskara Lash Princess",
        description: "Kirpiklere dolgunluk ve kıvrım kazandıran, gün boyu kalıcı ve topaklanma yapmayan popüler maskara."
    },
    2: {
        title: "Aynalı Far Paleti",
        description: "Dahili aynası ve zengin renk tonlarıyla hem günlük hem gece makyajına uygun çok yönlü far paleti."
    },
    3: {
        title: "Sıkıştırılmış Yüz Pudrası",
        description: "Ciltteki parlamayı kontrol altına alan, pürüzsüz ve mat bir bitiş sağlayan ince yapılı pudra."
    },
    4: {
        title: "Kırmızı Ruj",
        description: "Yoğun pigmentli, kremsi dokusuyla dudakları kurutmadan canlı görünüm sunan klasik kırmızı ruj."
    },
    5: {
        title: "Kırmızı Oje",
        description: "Parlak bitişli, hızlı kuruyan ve soyulmaya karşı dayanıklı canlı kırmızı oje."
    },
    6: {
        title: "Calvin Klein CK One Parfüm",
        description: "Ferah narenciye ve hafif odunsu notaları bir araya getiren ikonik unisex günlük parfüm."
    },
    7: {
        title: "Chanel Coco Noir EDP",
        description: "Sıcak baharat, gül ve paçuli notalarıyla etkileyici ve kalıcı bir gece parfümü."
    },
    8: {
        title: "Dior J'adore EDP",
        description: "Zarif çiçeksi notalarıyla feminen ve sofistike bir koku deneyimi sunan parfüm."
    },
    9: {
        title: "Dolce Shine EDP",
        description: "Meyveli ve güneşli çiçek notalarıyla enerjik ve ferah bir his veren kadın parfümü."
    },
    10: {
        title: "Gucci Bloom EDP",
        description: "Yasemin ve sümbülteber özleriyle zenginleştirilmiş, doğal ve kalıcı çiçeksi parfüm."
    },
    11: {
        title: "Annibale Colombo Çift Kişilik Yatak",
        description: "Masif ahşap işçiliği ve modern tasarımıyla yatak odasına şıklık katan dayanıklı karyola."
    },
    12: {
        title: "Annibale Colombo Koltuk",
        description: "Ergonomik oturma yapısı ve yumuşak döşemesiyle salonunuza konfor katan tekli koltuk."
    },
    13: {
        title: "Kiraz Ağacı Komodin",
        description: "Çekmeceli depolama alanı ve doğal kiraz ağacı kaplamasıyla kullanışlı başucu komodini."
    },
    14: {
        title: "Knoll Saarinen Yönetici Koltuğu",
        description: "Uzun süreli çalışmalarda bel desteği sağlayan, modern tasarımlı ergonomik ofis koltuğu."
    },
    15: {
        title: "Ahşap Lavabo Dolabı & Ayna",
        description: "Nem dayanımlı ahşap gövdesi ve geniş aynasıyla banyolara düzen ve estetik katan dolap seti."
    },
    16: {
        title: "Taze Elma (1 kg)",
        description: "Doğal ve sulu, günlük atıştırmalık veya tatlı tarifleri için taze kırmızı elma."
    },
    17: {
        title: "Dana Kuşbaşı Et (500 g)",
        description: "Yemeklik doğranmış, taze ve yüksek proteinli dana kuşbaşı et."
    },
    18: {
        title: "Kedi Maması (1 kg)",
        description: "Yetişkin kedilerin günlük vitamin ve mineral ihtiyacını karşılayan dengeli kuru mama."
    },
    19: {
        title: "Tavuk Eti (500 g)",
        description: "Izgara, fırın ve tencere yemekleri için taze hazırlanmış tavuk eti."
    },
    20: {
        title: "Sıvı Ayçiçek Yağı (1 L)",
        description: "Kızartmalar ve tüm sıcak-soğuk yemekler için hafif ve doğal ayçiçek yağı."
    }
};

function translateCategory(category) {
    return CATEGORY_TR[category] || (category.charAt(0).toUpperCase() + category.slice(1));
}

function localizeProducts(rawProducts) {
    return rawProducts.map(function (item) {
        const trData = PRODUCT_TR[item.id];
        return {
            ...item,
            title: trData ? trData.title : item.title,
            description: trData ? trData.description : item.description,
            categoryLabel: translateCategory(item.category)
        };
    });
}

// Favorileri localStorage'dan okuma ve kaydetme
function loadFavorites() {
    try {
        const saved = localStorage.getItem(FAVORITES_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch (error) {
        console.error("Favoriler okunamadı:", error);
        return [];
    }
}

function saveFavorites() {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds));
}

function toggleFavorite(productId) {
    if (favoriteIds.includes(productId)) {
        favoriteIds = favoriteIds.filter(function (id) {
            return id !== productId;
        });
    } else {
        favoriteIds.push(productId);
    }

    saveFavorites();
    applyFiltersAndSort();
}

// API'den ürünlerin çekilmesi
async function fetchProducts() {
    message.textContent = "Ürünler yükleniyor...";
    refreshBtn.disabled = true;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("API bağlantı hatası");
        }

        const data = await response.json();
        products = localizeProducts(data.products);

        populateCategories(products);
        applyFiltersAndSort();
    } catch (error) {
        console.error(error);
        message.textContent = "Ürünler yüklenemedi. İnternet bağlantınızı kontrol ediniz.";
    } finally {
        refreshBtn.disabled = false;
    }
}

// Benzersiz kategorileri belirleyip Türkçe etiketlerle seçim kutusuna ekleme
function populateCategories(productArray) {
    const categories = [...new Set(productArray.map(function (product) {
        return product.category;
    }))];

    categorySelect.replaceChildren();

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "Tüm Kategoriler";
    categorySelect.appendChild(allOption);

    categories.forEach(function (category) {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = translateCategory(category);
        categorySelect.appendChild(option);
    });
}

// Arama, kategori, favori filtresi ve fiyata göre sıralama
function applyFiltersAndSort() {
    const searchText = searchInput.value
        .trim()
        .toLocaleLowerCase("tr-TR");
    const selectedCategory = categorySelect.value;
    const sortOrder = sortSelect.value;

    const filteredProducts = products.filter(function (product) {
        const matchesSearch = product.title
            .toLocaleLowerCase("tr-TR")
            .includes(searchText);
        const matchesCategory =
            selectedCategory === "all" || product.category === selectedCategory;
        const matchesFavorite =
            !showOnlyFavorites || favoriteIds.includes(product.id);

        return matchesSearch && matchesCategory && matchesFavorite;
    });

    const sortedProducts = [...filteredProducts];

    if (sortOrder === "price-asc") {
        sortedProducts.sort(function (a, b) {
            return a.price - b.price;
        });
    } else if (sortOrder === "price-desc") {
        sortedProducts.sort(function (a, b) {
            return b.price - a.price;
        });
    }

    message.textContent = `${sortedProducts.length} ürün listeleniyor.`;
    renderProducts(sortedProducts);
}

// Ürün kartlarının dinamik oluşturulması
function renderProducts(productArray) {
    productList.replaceChildren();

    if (productArray.length === 0) {
        message.textContent = showOnlyFavorites
            ? "Henüz favori ürün eklemediniz veya filtreye uygun favori bulunamadı."
            : "Ürün bulunamadı.";
        return;
    }

    productArray.forEach(function (product) {
        const isFav = favoriteIds.includes(product.id);

        const card = document.createElement("article");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.thumbnail;
        image.alt = product.title;

        const title = document.createElement("h3");
        title.textContent = product.title;

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = product.categoryLabel;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = `$${product.price.toFixed(2)}`;

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const detailBtn = document.createElement("button");
        detailBtn.className = "detail-btn";
        detailBtn.textContent = "İncele";
        detailBtn.addEventListener("click", function () {
            showProductDetail(product.id);
        });

        const favBtn = document.createElement("button");
        favBtn.className = isFav ? "fav-btn is-favorite" : "fav-btn";
        favBtn.textContent = isFav ? "★" : "☆";
        favBtn.setAttribute(
            "aria-label",
            isFav ? "Favorilerden çıkar" : "Favorilere ekle"
        );
        favBtn.title = isFav ? "Favorilerden çıkar" : "Favorilere ekle";
        favBtn.addEventListener("click", function () {
            toggleFavorite(product.id);
        });

        actions.append(detailBtn, favBtn);
        card.append(image, title, category, price, actions);
        productList.appendChild(card);
    });
}

// Filtre ve sıralama olay dinleyicileri
searchInput.addEventListener("input", applyFiltersAndSort);
categorySelect.addEventListener("change", applyFiltersAndSort);
sortSelect.addEventListener("change", applyFiltersAndSort);

favFilterBtn.addEventListener("click", function () {
    showOnlyFavorites = !showOnlyFavorites;
    favFilterBtn.classList.toggle("active", showOnlyFavorites);
    favFilterBtn.setAttribute("aria-pressed", String(showOnlyFavorites));
    favFilterBtn.textContent = showOnlyFavorites
        ? "★ Sadece Favoriler"
        : "☆ Sadece Favoriler";
    applyFiltersAndSort();
});

// Ürün detay görünümü
function showProductDetail(productId) {
    const product = products.find(function (item) {
        return item.id === productId;
    });

    if (!product) {
        return;
    }

    productList.hidden = true;
    detailView.hidden = false;
    document.querySelector(".search-area").hidden = true;
    message.hidden = true;

    productDetail.replaceChildren();

    const image = document.createElement("img");
    image.src = product.thumbnail;
    image.alt = product.title;

    const title = document.createElement("h2");
    title.textContent = product.title;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = `$${product.price.toFixed(2)}`;

    const description = document.createElement("p");
    description.textContent = product.description;

    const category = document.createElement("p");
    category.textContent = `Kategori: ${product.categoryLabel}`;

    const rating = document.createElement("p");
    rating.textContent = `Puan: ${product.rating} / 5`;

    const stock = document.createElement("p");
    stock.textContent = `Stok: ${product.stock} adet`;

    productDetail.append(
        image,
        title,
        price,
        description,
        category,
        rating,
        stock
    );

    window.scrollTo(0, 0);
}

// Geri dönme ve yenileme butonları
backBtn.addEventListener("click", function () {
    detailView.hidden = true;
    productList.hidden = false;
    document.querySelector(".search-area").hidden = false;
    message.hidden = false;
});

refreshBtn.addEventListener("click", function () {
    searchInput.value = "";
    categorySelect.value = "all";
    sortSelect.value = "default";
    showOnlyFavorites = false;
    favFilterBtn.classList.remove("active");
    favFilterBtn.setAttribute("aria-pressed", "false");
    favFilterBtn.textContent = "☆ Sadece Favoriler";
    fetchProducts();
});

// İnternet bağlantısı durum kontrolü
function updateConnectionStatus() {
    if (navigator.onLine) {
        connectionStatus.textContent = "● Çevrim içi";
        connectionStatus.className = "status online";
    } else {
        connectionStatus.textContent = "● Çevrim dışı - Kayıtlı veriler görüntüleniyor.";
        connectionStatus.className = "status offline";
    }
}

window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);
updateConnectionStatus();

// Koyu / Aydınlık Tema Yönetimi
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-theme");
    themeBtn.textContent = "☀️";
}

themeBtn.addEventListener("click", function () {
    const isDark = document.body.classList.toggle("dark-theme");

    if (isDark) {
        localStorage.setItem("theme", "dark");
        themeBtn.textContent = "☀️";
    } else {
        localStorage.setItem("theme", "light");
        themeBtn.textContent = "🌙";
    }
});

// Uygulama yükleme (PWA Install) yönetimi
window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredPrompt = event;
    installBtn.hidden = false;
});

installBtn.addEventListener("click", async function () {
    if (!deferredPrompt) {
        return;
    }

    await deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;

    if (result.outcome === "accepted") {
        console.log("Kullanıcı yüklemeyi kabul etti.");
    } else {
        console.log("Kullanıcı yüklemeyi reddetti.");
    }

    deferredPrompt = null;
    installBtn.hidden = true;
});

window.addEventListener("appinstalled", function () {
    installBtn.hidden = true;
    deferredPrompt = null;
    console.log("SmartShop uygulaması yüklendi.");
});

// Service Worker kaydı
if ("serviceWorker" in navigator) {
    window.addEventListener("load", async function () {
        try {
            const registration = await navigator.serviceWorker.register("./sw.js");
            console.log("Service Worker kaydedildi:", registration.scope);
        } catch (error) {
            console.error("Service Worker kayıt hatası:", error);
        }
    });
}

// Uygulamanın başlatılması
fetchProducts();