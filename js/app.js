// SkinMatch - Main Application Controller
// Mendukung manajemen database lokal, mesin rekomendasi AI, filter multi-dimensi, detail produk resmi BPOM, favorit & komparasi, serta Admin CRUD

(function() {
  'use strict';

  var STORAGE_KEY_PRODUCTS = 'skinmatch_products_db_v1';
  var STORAGE_KEY_FAVORITES = 'skinmatch_favorites_v1';
  var STORAGE_KEY_USER_PROFILE = 'skinmatch_user_profile_v1';

  var AppState = {
    products: [],
    brands: [],
    favorites: [],
    compareList: [],
    currentTab: 'tab-home',
    activeBrandFilter: null,
    activeCategoryFilter: 'all',
    activeSkinTypeFilter: 'all',
    activeConcernFilter: 'all',
    activeSort: 'recommended',
    searchQuery: '',
    minPrice: 0,
    maxPrice: 500000,
    userProfile: {
      skinType: 'berminyak',
      skinConcerns: ['jerawat', 'kemerahan'],
      sensitivity: 'sedang',
      maxBudget: 250000
    },
    recommendationResults: null,
    editingProductId: null
  };

  // Format Rupiah
  function formatRupiah(number) {
    if (number === null || number === undefined || number === 0 || isNaN(number)) {
      return "Harga belum tersedia";
    }
    return "Rp " + number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  // Format Kategori
  function formatCategoryName(cat) {
    return cat || "Umum";
  }

  // Inisialisasi Database
  function initDatabase() {
    AppState.brands = window.SKINMATCH_BRANDS || [];
    var savedProducts = localStorage.getItem(STORAGE_KEY_PRODUCTS);
    if (savedProducts) {
      try {
        AppState.products = JSON.parse(savedProducts);
      } catch (e) {
        AppState.products = window.SKINMATCH_DEFAULT_PRODUCTS || [];
      }
    } else {
      AppState.products = window.SKINMATCH_DEFAULT_PRODUCTS || [];
      saveProductsToStorage();
    }

    var savedFavs = localStorage.getItem(STORAGE_KEY_FAVORITES);
    if (savedFavs) {
      try {
        AppState.favorites = JSON.parse(savedFavs);
      } catch (e) {
        AppState.favorites = [];
      }
    }

    var savedProfile = localStorage.getItem(STORAGE_KEY_USER_PROFILE);
    if (savedProfile) {
      try {
        AppState.userProfile = JSON.parse(savedProfile);
      } catch (e) {}
    }

    updateFavoritesCount();
  }

  function saveProductsToStorage() {
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(AppState.products));
  }

  function saveFavoritesToStorage() {
    localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(AppState.favorites));
    updateFavoritesCount();
  }

  function saveUserProfileToStorage() {
    localStorage.setItem(STORAGE_KEY_USER_PROFILE, JSON.stringify(AppState.userProfile));
  }

  function updateFavoritesCount() {
    var countEl = document.getElementById('fav-count-badge');
    if (countEl) {
      countEl.innerText = AppState.favorites.length;
      countEl.style.display = AppState.favorites.length > 0 ? 'flex' : 'none';
    }
    var navFavCount = document.getElementById('nav-fav-count');
    if (navFavCount) {
      navFavCount.innerText = AppState.favorites.length > 0 ? '(' + AppState.favorites.length + ')' : '';
    }
  }

  // Navigasi Tab
  function switchTab(tabId) {
    AppState.currentTab = tabId;
    var allTabs = document.querySelectorAll('.app-tab-view');
    allTabs.forEach(function(tab) {
      tab.classList.remove('active-tab');
    });

    var targetTab = document.getElementById(tabId);
    if (targetTab) {
      targetTab.classList.add('active-tab');
    }

    var navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(function(item) {
      if (item.getAttribute('data-tab') === tabId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Render ulang saat masuk ke tab spesifik
    if (tabId === 'tab-recommendations') {
      runSkinMatchAnalysis();
    } else if (tabId === 'tab-brands') {
      renderBrandsList();
    } else if (tabId === 'tab-catalog') {
      renderCatalogProducts();
    } else if (tabId === 'tab-favorites') {
      renderFavoritesView();
    }

    // Scroll ke atas
    var viewport = document.getElementById('app-viewport');
    if (viewport) viewport.scrollTop = 0;
  }

  // Jalankan Analisis Rekomendasi
  function runSkinMatchAnalysis() {
    if (!window.SkinMatchEngine) return;
    var results = window.SkinMatchEngine.analyzeAndRecommend(AppState.userProfile, AppState.products);
    AppState.recommendationResults = results;
    renderRecommendationsView(results);
  }

  // Render Hasil Rekomendasi
  function renderRecommendationsView(results) {
    var container = document.getElementById('recommendations-container');
    if (!container) return;

    var routine = results.routineSteps;
    var topMatches = results.topMatches;

    var html = '';

    // Header Ringkasan Profil
    html += '<div class="hero-card" style="background: linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%); border-color: #BFDBFE;">';
    html += '  <div class="hero-pill" style="background: #DBEAFE; border-color: #93C5FD; color: #1E40AF;">AI Skin Profile Analisis</div>';
    html += '  <h2 class="hero-title" style="color: #1E3A8A; font-size: 16px;">Hasil Rekomendasi Skincare Lokal</h2>';
    html += '  <p class="hero-desc" style="color: #1E40AF;">Disesuaikan untuk jenis kulit <strong>' + results.userSummary.skinType.toUpperCase() + '</strong> dengan fokus ' + (results.userSummary.concerns.length > 0 ? results.userSummary.concerns.map(window.SkinMatchEngine.formatConcernName).join(', ') : 'perawatan rutin') + '.</p>';
    html += '  <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 6px;">';
    html += '    <span class="badge-tag">Sensitivitas: ' + results.userSummary.sensitivity.toUpperCase() + '</span>';
    html += '    <span class="badge-tag">Produk Terverifikasi BPOM</span>';
    html += '    <span class="badge-tag">100% Brand Asal Indonesia</span>';
    html += '  </div>';
    html += '</div>';

    // Rutinitas Bertahap (Step-by-step Routine)
    html += '<div style="margin-bottom: 20px;">';
    html += '  <div class="section-head">';
    html += '    <h3 class="section-title"><span style="color: var(--primary);">📋</span> Rekomendasi Rutinitas Skincare Harian</h3>';
    html += '  </div>';

    var steps = [
      { step: 1, label: "Langkah 1: Pembersihan", item: routine.cleanser, role: "Membersihkan kotoran & sebum pori tanpa merusak skin barrier" },
      { step: 2, label: "Langkah 2: Toner / Essence", item: routine.toner, role: "Menyeimbangkan pH dan mengembalikan hidrasi dasar" },
      { step: 3, label: "Langkah 3: Perawatan Target (Serum/Spot)", item: routine.treatment, role: "Konsentrasi zat aktif untuk menargetkan masalah kulit utama" },
      { step: 4, label: "Langkah 4: Pelembap (Moisturizer)", item: routine.moisturizer, role: "Mengunci kadar air dan memperkuat benteng pertahanan barrier" },
      { step: 5, label: "Langkah 5: Proteksi UV (Sunscreen)", item: routine.sunscreen, role: "Melindungi kulit tropis dari radiasi UVA, UVB, dan penuaan dini" }
    ];

    if (routine.eyeCare) {
      steps.push({ step: 6, label: "Langkah 6: Area Mata (Eye Cream)", item: routine.eyeCare, role: "Merawat lingkaran hitam dan kantung mata lelah" });
    }

    steps.forEach(function(s) {
      if (s.item) {
        var p = s.item.product;
        html += '<div class="routine-box" onclick="window.SkinMatchApp.openProductDetail(\'' + p.product_id + '\')">';
        html += '  <div class="routine-step-num">' + s.step + '</div>';
        html += '  <div class="routine-step-content">';
        html += '    <div class="routine-step-cat">' + s.label + ' • <span style="color: #059669; font-weight: 800;">' + s.item.matchScore + '% Cocok</span></div>';
        html += '    <div class="routine-step-prod">' + p.brand_name + ' - ' + p.product_name + '</div>';
        html += '    <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">' + s.role + '</div>';
        html += '  </div>';
        html += '  <div style="font-size: 12px; font-weight: 800; color: var(--text-main); white-space: nowrap;">' + formatRupiah(p.price) + '</div>';
        html += '</div>';
      }
    });
    html += '</div>';

    // Top Ranked Products Grid
    html += '<div class="section-head" style="margin-top: 20px;">';
    html += '  <h3 class="section-title"><span style="color: var(--secondary);">✨</span> Produk Lokal Paling Direkomendasikan</h3>';
    html += '  <span style="font-size: 11px; color: var(--text-muted);">' + topMatches.length + ' Pilihan Terbaik</span>';
    html += '</div>';

    html += '<div class="product-grid">';
    topMatches.forEach(function(item) {
      var prod = item.product;
      var isFav = AppState.favorites.indexOf(prod.product_id) !== -1;
      html += '<div class="product-card" onclick="window.SkinMatchApp.openProductDetail(\'' + prod.product_id + '\')">';
      html += '  <div class="product-card-thumb">';
      html += '    <img src="' + prod.product_image + '" alt="' + prod.product_name + '" loading="lazy" onerror="this.src=\'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80\'">';
      html += '    <div class="badge-match-score">' + item.matchScore + '% Match</div>';
      html += '    <div class="badge-local-origin">🇮🇩 Asli Lokal</div>';
      html += '    <button class="btn-card-favorite ' + (isFav ? 'active' : '') + '" onclick="event.stopPropagation(); window.SkinMatchApp.toggleFavorite(\'' + prod.product_id + '\')">';
      html += '      <svg width="15" height="15" viewBox="0 0 24 24" fill="' + (isFav ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
      html += '    </button>';
      html += '  </div>';
      html += '  <div class="product-card-body">';
      html += '    <div class="product-card-brand">' + prod.brand_name + '</div>';
      html += '    <div class="product-card-title">' + prod.product_name + '</div>';
      html += '    <div class="product-card-category">' + formatCategoryName(prod.category) + '</div>';
      if (item.matchReasons && item.matchReasons.length > 0) {
        html += '    <div style="font-size: 10px; color: #047857; margin-bottom: 6px; line-height: 1.25;">✔ ' + item.matchReasons[0] + '</div>';
      }
      html += '    <div class="product-card-price ' + (!prod.price ? 'empty-price' : '') + '">' + formatRupiah(prod.price) + '</div>';
      html += '  </div>';
      html += '</div>';
    });
    html += '</div>';

    container.innerHTML = html;
  }

  // Render Daftar Brand Lokal Indonesia
  function renderBrandsList() {
    var container = document.getElementById('brands-container');
    if (!container) return;

    var filterSkin = document.getElementById('brand-page-filter-skin');
    var selectedSkin = filterSkin ? filterSkin.value : 'all';

    var filterPrice = document.getElementById('brand-page-filter-price');
    var selectedPrice = filterPrice ? filterPrice.value : 'all';

    var html = '';

    // Notice Edukasi Brand Origin
    html += '<div style="background: #F1F5F9; border-left: 4px solid var(--secondary); padding: 12px 14px; border-radius: var(--radius-sm); margin-bottom: 16px; font-size: 11.5px; color: var(--text-main);">';
    html += '  <strong>Verifikasi Merek Asal Indonesia:</strong> Direktori ini 100% memuat brand skincare asal Indonesia yang berizin resmi BPOM RI. Merek internasional yang populer di Indonesia (seperti Skintific dari Tiongkok) secara sengaja dipisahkan untuk menjaga integritas data lokal.';
    html += '  <div style="margin-top: 6px;"><a href="javascript:void(0)" onclick="window.SkinMatchApp.openBrandEducationModal()" style="color: var(--primary); font-weight: 700; text-decoration: underline;">Pelajari Pembeda Asal Brand & Klarifikasi Skintific & Glad2Glow &rarr;</a></div>';
    html += '</div>';

    var brands = AppState.brands;

    // Filter Brands by criteria
    var filteredBrands = brands.filter(function(b) {
      if (selectedSkin !== 'all') {
        var hasSkinProduct = AppState.products.some(function(p) {
          return p.brand_name.toLowerCase() === b.name.toLowerCase() &&
                 (p.suitable_skin_types || []).indexOf(selectedSkin) !== -1;
        });
        if (!hasSkinProduct) return false;
      }
      return true;
    });

    html += '<div class="brand-grid">';
    filteredBrands.forEach(function(b) {
      var brandProducts = AppState.products.filter(function(p) {
        return p.brand_name.toLowerCase() === b.name.toLowerCase();
      });

      html += '<div class="brand-card" onclick="window.SkinMatchApp.openBrandDetailModal(\'' + b.id + '\')">';
      html += '  <div class="brand-card-top">';
      html += '    <img src="' + b.logo + '" class="brand-card-logo" alt="' + b.name + '">';
      html += '    <div class="brand-card-info" style="flex: 1;">';
      html += '      <div style="display: flex; justify-content: space-between; align-items: center;">';
      html += '        <h3>' + b.name + '</h3>';
      html += '        <span class="badge-tag badge-bpom">🇮🇩 Lokal Asli</span>';
      html += '      </div>';
      html += '      <div class="brand-card-company">' + b.company + ' • ' + b.headquarters + '</div>';
      html += '      <div class="brand-card-meta">';
      html += '        <span class="badge-tag">' + brandProducts.length + ' Produk</span>';
      html += '        <span class="badge-tag">' + b.priceRange + '</span>';
      html += '      </div>';
      html += '    </div>';
      html += '  </div>';
      html += '  <div class="brand-card-desc">' + b.description + '</div>';
      html += '  <div class="brand-card-footer">';
      html += '    <span style="color: var(--text-muted); font-size: 11px;">Kategori: ' + b.categories.slice(0, 4).join(', ') + '...</span>';
      html += '    <span style="color: var(--primary); font-weight: 700; font-size: 11px;">Lihat Katalog Brand &rarr;</span>';
      html += '  </div>';
      html += '</div>';
    });
    html += '</div>';

    container.innerHTML = html;
  }

  // Render Katalog & Filter
  function renderCatalogProducts() {
    var container = document.getElementById('catalog-products-container');
    var countEl = document.getElementById('catalog-count-info');
    if (!container) return;

    var filtered = AppState.products.filter(function(p) {
      // 1. Search Query
      if (AppState.searchQuery) {
        var q = AppState.searchQuery.toLowerCase();
        var matchName = p.product_name.toLowerCase().indexOf(q) !== -1;
        var matchBrand = p.brand_name.toLowerCase().indexOf(q) !== -1;
        var matchCategory = p.category.toLowerCase().indexOf(q) !== -1;
        var matchIngredients = (p.main_ingredients || []).join(" ").toLowerCase().indexOf(q) !== -1;
        if (!matchName && !matchBrand && !matchCategory && !matchIngredients) {
          return false;
        }
      }

      // 2. Kategori
      if (AppState.activeCategoryFilter !== 'all' && p.category !== AppState.activeCategoryFilter) {
        return false;
      }

      // 3. Jenis Kulit
      if (AppState.activeSkinTypeFilter !== 'all') {
        var types = (p.suitable_skin_types || []).map(function(t) { return t.toLowerCase(); });
        if (types.indexOf(AppState.activeSkinTypeFilter) === -1 && types.indexOf("normal") === -1 && types.indexOf("semua") === -1) {
          return false;
        }
      }

      // 4. Masalah Kulit
      if (AppState.activeConcernFilter !== 'all') {
        var concerns = p.skin_concerns || [];
        if (concerns.indexOf(AppState.activeConcernFilter) === -1) {
          return false;
        }
      }

      // 5. Rentang Harga
      if (p.price && (p.price < AppState.minPrice || p.price > AppState.maxPrice)) {
        return false;
      }

      return true;
    });

    // Pengurutan (Sorting)
    if (AppState.activeSort === 'price-low') {
      filtered.sort(function(a, b) {
        return (a.price || 999999) - (b.price || 999999);
      });
    } else if (AppState.activeSort === 'price-high') {
      filtered.sort(function(a, b) {
        return (b.price || 0) - (a.price || 0);
      });
    } else if (AppState.activeSort === 'brand-asc') {
      filtered.sort(function(a, b) {
        return a.brand_name.localeCompare(b.brand_name);
      });
    }

    if (countEl) {
      countEl.innerText = 'Menampilkan ' + filtered.length + ' produk lokal terverifikasi';
    }

    if (filtered.length === 0) {
      container.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 40px 10px; color: var(--text-muted);"><div style="font-size: 32px; margin-bottom: 8px;">🔍</div><div style="font-weight: 700; font-size: 14px;">Tidak ada produk yang cocok</div><div style="font-size: 12px; margin-top: 4px;">Coba ubah kata kunci pencarian atau sesuaikan filter jenis kulit dan harga.</div></div>';
      return;
    }

    var html = '';
    filtered.forEach(function(prod) {
      var isFav = AppState.favorites.indexOf(prod.product_id) !== -1;
      html += '<div class="product-card" onclick="window.SkinMatchApp.openProductDetail(\'' + prod.product_id + '\')">';
      html += '  <div class="product-card-thumb">';
      html += '    <img src="' + prod.product_image + '" alt="' + prod.product_name + '" loading="lazy" onerror="this.src=\'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80\'">';
      html += '    <div class="badge-local-origin">🇮🇩 BPOM Asli</div>';
      html += '    <button class="btn-card-favorite ' + (isFav ? 'active' : '') + '" onclick="event.stopPropagation(); window.SkinMatchApp.toggleFavorite(\'' + prod.product_id + '\')">';
      html += '      <svg width="15" height="15" viewBox="0 0 24 24" fill="' + (isFav ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
      html += '    </button>';
      html += '  </div>';
      html += '  <div class="product-card-body">';
      html += '    <div class="product-card-brand">' + prod.brand_name + '</div>';
      html += '    <div class="product-card-title">' + prod.product_name + '</div>';
      html += '    <div class="product-card-category">' + formatCategoryName(prod.category) + '</div>';
      html += '    <div class="product-card-price ' + (!prod.price ? 'empty-price' : '') + '">' + formatRupiah(prod.price) + '</div>';
      html += '  </div>';
      html += '</div>';
    });

    container.innerHTML = html;
  }

  // Render Favorit & Komparasi
  function renderFavoritesView() {
    var favContainer = document.getElementById('favorites-product-grid');
    var emptyEl = document.getElementById('favorites-empty-state');
    var compareBadge = document.getElementById('compare-badge-count');
    if (!favContainer) return;

    var favProducts = AppState.products.filter(function(p) {
      return AppState.favorites.indexOf(p.product_id) !== -1;
    });

    if (compareBadge) {
      compareBadge.innerText = AppState.compareList.length;
    }

    if (favProducts.length === 0) {
      favContainer.style.display = 'none';
      if (emptyEl) emptyEl.style.display = 'block';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    favContainer.style.display = 'grid';

    var html = '';
    favProducts.forEach(function(prod) {
      var inCompare = AppState.compareList.indexOf(prod.product_id) !== -1;
      html += '<div class="product-card" onclick="window.SkinMatchApp.openProductDetail(\'' + prod.product_id + '\')">';
      html += '  <div class="product-card-thumb">';
      html += '    <img src="' + prod.product_image + '" alt="' + prod.product_name + '" loading="lazy">';
      html += '    <button class="btn-card-favorite active" onclick="event.stopPropagation(); window.SkinMatchApp.toggleFavorite(\'' + prod.product_id + '\')">';
      html += '      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
      html += '    </button>';
      html += '  </div>';
      html += '  <div class="product-card-body">';
      html += '    <div class="product-card-brand">' + prod.brand_name + '</div>';
      html += '    <div class="product-card-title">' + prod.product_name + '</div>';
      html += '    <div class="product-card-price ' + (!prod.price ? 'empty-price' : '') + '">' + formatRupiah(prod.price) + '</div>';
      html += '    <div style="margin-top: 8px;">';
      html += '      <button class="btn-secondary" style="width: 100%; font-size: 11px; padding: 6px; ' + (inCompare ? 'background: #EFF6FF; border-color: #3B82F6; color: #1D4ED8;' : '') + '" onclick="event.stopPropagation(); window.SkinMatchApp.toggleCompare(\'' + prod.product_id + '\')">';
      html +=          (inCompare ? '✓ Masuk Banding' : '+ Bandingkan');
      html += '      </button>';
      html += '    </div>';
      html += '  </div>';
      html += '</div>';
    });

    favContainer.innerHTML = html;
  }

  // Toggle Favorit
  function toggleFavorite(productId) {
    var idx = AppState.favorites.indexOf(productId);
    if (idx === -1) {
      AppState.favorites.push(productId);
    } else {
      AppState.favorites.splice(idx, 1);
    }
    saveFavoritesToStorage();

    // Re-render sesuai tab aktif
    if (AppState.currentTab === 'tab-catalog') renderCatalogProducts();
    if (AppState.currentTab === 'tab-recommendations') renderRecommendationsView(AppState.recommendationResults);
    if (AppState.currentTab === 'tab-favorites') renderFavoritesView();

    // Update tombol di modal jika terbuka
    var detailFavBtn = document.getElementById('modal-fav-toggle-btn');
    if (detailFavBtn && detailFavBtn.getAttribute('data-id') === productId) {
      var isFav = AppState.favorites.indexOf(productId) !== -1;
      detailFavBtn.innerHTML = isFav ? '❤️ Hapus dari Favorit' : '🤍 Simpan ke Favorit';
      detailFavBtn.style.color = isFav ? '#E11D48' : 'var(--text-main)';
    }
  }

  // Toggle Komparasi
  function toggleCompare(productId) {
    var idx = AppState.compareList.indexOf(productId);
    if (idx === -1) {
      if (AppState.compareList.length >= 4) {
        alert("Maksimal membandingkan 4 produk sekaligus.");
        return;
      }
      AppState.compareList.push(productId);
    } else {
      AppState.compareList.splice(idx, 1);
    }
    renderFavoritesView();
  }

  // Buka Modal Komparasi Produk
  function openCompareModal() {
    if (AppState.compareList.length < 2) {
      alert("Pilih minimal 2 produk untuk dibandingkan secara berdampingan.");
      return;
    }

    var modal = document.getElementById('compare-modal');
    var content = document.getElementById('compare-modal-content');
    if (!modal || !content) return;

    var prods = AppState.products.filter(function(p) {
      return AppState.compareList.indexOf(p.product_id) !== -1;
    });

    var html = '<div style="overflow-x: auto;"><table class="compare-table">';
    html += '<thead><tr><th>Fitur & Spesifikasi</th>';
    prods.forEach(function(p) {
      html += '<th style="min-width: 150px; text-align: center;">';
      html += '  <img src="' + p.product_image + '" style="width: 70px; height: 70px; object-fit: cover; border-radius: 8px; margin-bottom: 6px;">';
      html += '  <div style="font-size: 11px; font-weight: 800; color: var(--primary);">' + p.brand_name + '</div>';
      html += '  <div style="font-size: 11.5px; font-weight: 700;">' + p.product_name + '</div>';
      html += '  <button class="btn-sm-action btn-sm-danger" style="margin-top: 6px;" onclick="window.SkinMatchApp.toggleCompare(\'' + p.product_id + '\'); window.SkinMatchApp.openCompareModal();">Hapus</button>';
      html += '</th>';
    });
    html += '</tr></thead><tbody>';

    // Baris Kategori
    html += '<tr><td><strong>Kategori</strong></td>';
    prods.forEach(function(p) { html += '<td>' + p.category + '</td>'; });
    html += '</tr>';

    // Baris Harga
    html += '<tr><td><strong>Harga Resmi</strong></td>';
    prods.forEach(function(p) { html += '<td style="font-weight: 800; color: var(--text-main);">' + formatRupiah(p.price) + '</td>'; });
    html += '</tr>';

    // Baris Izin BPOM
    html += '<tr><td><strong>Izin Edar BPOM</strong></td>';
    prods.forEach(function(p) { html += '<td><span class="bpom-verify-badge">✓ ' + p.bpom_number + '</span></td>'; });
    html += '</tr>';

    // Baris Jenis Kulit
    html += '<tr><td><strong>Jenis Kulit Cocok</strong></td>';
    prods.forEach(function(p) {
      html += '<td>' + (p.suitable_skin_types || []).join(', ') + '</td>';
    });
    html += '</tr>';

    // Baris Kandungan Utama
    html += '<tr><td><strong>Kandungan Kunci</strong></td>';
    prods.forEach(function(p) {
      html += '<td>' + (p.main_ingredients || []).map(function(ing) { return '• ' + ing; }).join('<br>') + '</td>';
    });
    html += '</tr>';

    // Baris Manfaat
    html += '<tr><td><strong>Klaim Manfaat Utama</strong></td>';
    prods.forEach(function(p) {
      html += '<td style="font-size: 10.5px;">' + (p.benefits || []).map(function(b) { return '✓ ' + b; }).join('<br>') + '</td>';
    });
    html += '</tr>';

    html += '</tbody></table></div>';

    content.innerHTML = html;
    modal.classList.add('active');
  }

  // Buka Modal Detail Produk
  function openProductDetail(productId) {
    var prod = AppState.products.filter(function(p) { return p.product_id === productId; })[0];
    if (!prod) return;

    var modal = document.getElementById('product-detail-modal');
    var content = document.getElementById('product-detail-content');
    if (!modal || !content) return;

    var isFav = AppState.favorites.indexOf(prod.product_id) !== -1;

    var html = '';
    html += '<div class="detail-img-box">';
    html += '  <img src="' + prod.product_image + '" alt="' + prod.product_name + '" onerror="this.src=\'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80\'">';
    html += '</div>';

    html += '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">';
    html += '  <div class="detail-brand">' + prod.brand_name + ' • ' + prod.category + '</div>';
    html += '  <span class="badge-tag badge-bpom">🇮🇩 Brand Asli Indonesia</span>';
    html += '</div>';

    html += '<h2 class="detail-title">' + prod.product_name + '</h2>';

    html += '<div class="detail-price-row">';
    html += '  <div class="detail-price ' + (!prod.price ? 'empty-price' : '') + '">' + formatRupiah(prod.price) + '</div>';
    html += '  <div class="bpom-verify-badge"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5zm-2 16l-4-4 1.41-1.41L10 15.17l6.59-6.59L18 10l-8 8z"/></svg> BPOM: ' + prod.bpom_number + '</div>';
    html += '</div>';

    // Deskripsi
    html += '<div class="detail-section-label">Deskripsi Produk</div>';
    html += '<p style="font-size: 12px; line-height: 1.5; color: var(--text-main); margin-bottom: 12px;">' + prod.product_description + '</p>';

    // Kandungan Utama & Fungsi
    html += '<div class="detail-section-label">Kandungan Utama & Fungsinya</div>';
    html += '<table class="ingredient-table">';
    (prod.main_ingredients || []).forEach(function(ing) {
      var func = (prod.ingredient_functions && prod.ingredient_functions[ing]) || "Mendukung efektivitas perawatan kulit";
      html += '<tr><td class="ing-name">• ' + ing + '</td><td class="ing-func">' + func + '</td></tr>';
    });
    html += '</table>';

    // Manfaat Produk
    html += '<div class="detail-section-label">Manfaat Nyata</div>';
    html += '<ul style="padding-left: 18px; font-size: 12px; color: var(--text-main); line-height: 1.5; margin-bottom: 12px;">';
    (prod.benefits || []).forEach(function(b) {
      html += '<li>' + b + '</li>';
    });
    html += '</ul>';

    // Kesesuaian Kulit
    html += '<div class="detail-section-label">Jenis Kulit & Masalah Terkait</div>';
    html += '<div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px;">';
    (prod.suitable_skin_types || []).forEach(function(t) {
      html += '<span class="badge-tag" style="background: #EFF6FF; color: #1D4ED8; font-weight: 700;">' + t.toUpperCase() + '</span>';
    });
    (prod.skin_concerns || []).forEach(function(c) {
      html += '<span class="badge-tag" style="background: #FEE2E2; color: #991B1B;">' + (window.SkinMatchEngine ? window.SkinMatchEngine.formatConcernName(c) : c) + '</span>';
    });
    html += '</div>';

    // Petunjuk Penggunaan
    html += '<div class="detail-section-label">Cara Pemakaian yang Tepat</div>';
    html += '<p style="font-size: 12px; line-height: 1.5; color: var(--text-main); background: #F8FAFC; border: 1px solid var(--border-light); padding: 10px; border-radius: 8px; margin-bottom: 16px;">' + prod.usage_instructions + '</p>';

    // Tombol Aksi
    html += '<div style="display: flex; flex-direction: column; gap: 8px; margin-top: 10px;">';
    html += '  <a href="' + (prod.purchase_link || '#') + '" target="_blank" rel="noopener noreferrer" class="btn-primary" style="text-decoration: none;">';
    html += '    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg> Buka & Beli Produk (Toko Resmi)';
    html += '  </a>';
    html += '  <div style="display: flex; gap: 8px;">';
    html += '    <button id="modal-fav-toggle-btn" data-id="' + prod.product_id + '" class="btn-secondary" style="flex: 1; ' + (isFav ? 'color: #E11D48;' : '') + '" onclick="window.SkinMatchApp.toggleFavorite(\'' + prod.product_id + '\')">';
    html +=        (isFav ? '❤️ Hapus Favorit' : '🤍 Simpan ke Favorit');
    html += '    </button>';
    html += '    <button class="btn-secondary" style="flex: 1;" onclick="window.SkinMatchApp.toggleCompare(\'' + prod.product_id + '\'); alert(\'Produk ditambahkan ke daftar komparasi!\');">';
    html += '      ⚖️ Bandingkan';
    html += '    </button>';
    html += '  </div>';
    html += '</div>';

    content.innerHTML = html;
    modal.classList.add('active');
  }

  // Buka Modal Detail Brand Spesifik
  function openBrandDetailModal(brandId) {
    var brand = AppState.brands.filter(function(b) { return b.id === brandId; })[0];
    if (!brand) return;

    var modal = document.getElementById('brand-detail-modal');
    var content = document.getElementById('brand-detail-content');
    if (!modal || !content) return;

    var brandProducts = AppState.products.filter(function(p) {
      return p.brand_name.toLowerCase() === brand.name.toLowerCase();
    });

    var html = '';
    html += '<div style="display: flex; gap: 14px; align-items: center; margin-bottom: 12px; border-bottom: 1px solid var(--border-light); padding-bottom: 12px;">';
    html += '  <img src="' + brand.logo + '" style="width: 60px; height: 60px; border-radius: 12px; object-fit: cover; border: 1px solid var(--border-light);">';
    html += '  <div>';
    html += '    <h2 style="font-size: 18px; font-weight: 800;">' + brand.name + '</h2>';
    html += '    <div style="font-size: 11px; color: var(--text-muted);">' + brand.company + '</div>';
    html += '    <div style="font-size: 11px; color: var(--secondary); font-weight: 600;">' + brand.headquarters + ' (Berdiri ' + brand.founded + ')</div>';
    html += '  </div>';
    html += '</div>';

    html += '<p style="font-size: 12px; color: var(--text-main); line-height: 1.45; margin-bottom: 12px;">' + brand.description + '</p>';

    html += '<div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 16px;">';
    brand.certifications.forEach(function(c) {
      html += '<span class="badge-tag badge-bpom">✓ ' + c + '</span>';
    });
    html += '</div>';

    html += '<div class="section-head">';
    html += '  <h3 class="section-title">Katalog Produk ' + brand.name + ' (' + brandProducts.length + ')</h3>';
    html += '</div>';

    html += '<div class="product-grid">';
    brandProducts.forEach(function(p) {
      html += '<div class="product-card" onclick="window.SkinMatchApp.openProductDetail(\'' + p.product_id + '\')">';
      html += '  <div class="product-card-thumb"><img src="' + p.product_image + '"></div>';
      html += '  <div class="product-card-body">';
      html += '    <div class="product-card-title">' + p.product_name + '</div>';
      html += '    <div class="product-card-category">' + p.category + '</div>';
      html += '    <div class="product-card-price ' + (!p.price ? 'empty-price' : '') + '">' + formatRupiah(p.price) + '</div>';
      html += '  </div>';
      html += '</div>';
    });
    html += '</div>';

    html += '<div style="margin-top: 16px;">';
    html += '  <a href="' + brand.officialStore + '" target="_blank" rel="noopener noreferrer" class="btn-primary" style="text-decoration: none;">Kunjungi Website Resmi ' + brand.name + ' &rarr;</a>';
    html += '</div>';

    content.innerHTML = html;
    modal.classList.add('active');
  }

  // Buka Modal Edukasi Klarifikasi Asal Merek (Skintific & Glad2Glow)
  function openBrandEducationModal() {
    var modal = document.getElementById('brand-education-modal');
    var content = document.getElementById('brand-education-content');
    if (!modal || !content) return;

    var edu = window.SKINMATCH_BRAND_EDUCATION;
    var html = '';
    html += '<div class="hero-card" style="background: #FFFBEB; border-color: #FDE68A; margin-bottom: 14px;">';
    html += '  <div class="hero-pill" style="background: #FEF3C7; border-color: #FCD34D; color: #92400E;">Transparansi & Validasi Asal Merek</div>';
    html += '  <h3 style="font-size: 15px; font-weight: 800; color: #78350F; margin-bottom: 4px;">Pembedaan Brand Lokal vs Internasional</h3>';
    html += '  <p style="font-size: 11.5px; color: #92400E; line-height: 1.45;">' + edu.ruleNote + '</p>';
    html += '</div>';

    edu.clarifications.forEach(function(c) {
      html += '<div style="background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 12px; padding: 14px; margin-bottom: 12px;">';
      html += '  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">';
      html += '    <h4 style="font-size: 15px; font-weight: 800; color: #0F172A;">' + c.brand + '</h4>';
      html += '    <span class="badge-tag" style="background: #FEE2E2; color: #991B1B; font-weight: 700;">' + c.status + '</span>';
      html += '  </div>';
      html += '  <div style="font-size: 11px; font-weight: 600; color: var(--secondary); margin-bottom: 6px;">Asal Negara / Registrasi: ' + c.origin + '</div>';
      html += '  <p style="font-size: 11.5px; color: var(--text-main); line-height: 1.45; margin-bottom: 8px;">' + c.explanation + '</p>';
      html += '  <div style="font-size: 11px; background: #F8FAFC; border: 1px solid #E2E8F0; padding: 8px 10px; border-radius: 6px; color: #059669; font-weight: 600;">' + c.recommendation + '</div>';
      html += '</div>';
    });

    html += '<div style="text-align: center; margin-top: 10px;">';
    html += '  <button class="btn-primary" onclick="window.SkinMatchApp.closeModal(\'brand-education-modal\')">Saya Mengerti</button>';
    html += '</div>';

    content.innerHTML = html;
    modal.classList.add('active');
  }

  // Admin Dashboard Functions
  function openAdminModal() {
    var modal = document.getElementById('admin-modal');
    if (!modal) return;
    renderAdminProductTable();
    modal.classList.add('active');
  }

  function renderAdminProductTable() {
    var tbody = document.getElementById('admin-product-tbody');
    if (!tbody) return;

    var html = '';
    AppState.products.forEach(function(p, idx) {
      html += '<tr>';
      html += '  <td>' + (idx + 1) + '</td>';
      html += '  <td><strong>' + p.brand_name + '</strong></td>';
      html += '  <td>' + p.product_name + '</td>';
      html += '  <td>' + p.category + '</td>';
      html += '  <td>' + formatRupiah(p.price) + '</td>';
      html += '  <td><span class="bpom-verify-badge" style="font-size: 9px; padding: 2px 4px;">' + p.bpom_number + '</span></td>';
      html += '  <td style="white-space: nowrap;">';
      html += '    <button class="btn-sm-action" onclick="window.SkinMatchApp.editProduct(\'' + p.product_id + '\')">Edit</button>';
      html += '    <button class="btn-sm-action btn-sm-danger" onclick="window.SkinMatchApp.deleteProduct(\'' + p.product_id + '\')">Hapus</button>';
      html += '  </td>';
      html += '</tr>';
    });

    tbody.innerHTML = html;
  }

  function editProduct(productId) {
    var p = AppState.products.filter(function(item) { return item.product_id === productId; })[0];
    if (!p) return;

    AppState.editingProductId = productId;
    document.getElementById('admin-form-title').innerText = "Edit Produk: " + p.product_name;
    document.getElementById('form-prod-id').value = p.product_id;
    document.getElementById('form-prod-brand').value = p.brand_name;
    document.getElementById('form-prod-name').value = p.product_name;
    document.getElementById('form-prod-category').value = p.category;
    document.getElementById('form-prod-price').value = p.price || "";
    document.getElementById('form-prod-bpom').value = p.bpom_number;
    document.getElementById('form-prod-image').value = p.product_image;
    document.getElementById('form-prod-ingredients').value = (p.main_ingredients || []).join(", ");
    document.getElementById('form-prod-benefits').value = (p.benefits || []).join("\n");
    document.getElementById('form-prod-instructions').value = p.usage_instructions;
    document.getElementById('form-prod-desc').value = p.product_description;
    document.getElementById('form-prod-link').value = p.purchase_link;

    // Scroll form into view
    document.getElementById('admin-product-form').scrollIntoView({ behavior: 'smooth' });
  }

  function saveProductForm(e) {
    if (e) e.preventDefault();

    var id = document.getElementById('form-prod-id').value.trim();
    var brand = document.getElementById('form-prod-brand').value.trim();
    var name = document.getElementById('form-prod-name').value.trim();
    var category = document.getElementById('form-prod-category').value;
    var rawPrice = document.getElementById('form-prod-price').value.trim();
    var price = rawPrice === "" ? null : parseInt(rawPrice, 10);
    var bpom = document.getElementById('form-prod-bpom').value.trim();
    var image = document.getElementById('form-prod-image').value.trim() || "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80";
    var rawIng = document.getElementById('form-prod-ingredients').value.trim();
    var ingredients = rawIng ? rawIng.split(",").map(function(s) { return s.trim(); }) : [];
    var rawBenefits = document.getElementById('form-prod-benefits').value.trim();
    var benefits = rawBenefits ? rawBenefits.split("\n").map(function(s) { return s.trim(); }).filter(Boolean) : [];
    var instructions = document.getElementById('form-prod-instructions').value.trim();
    var desc = document.getElementById('form-prod-desc').value.trim();
    var link = document.getElementById('form-prod-link').value.trim();

    if (!id || !brand || !name || !bpom) {
      alert("Harap lengkapi Product ID, Brand, Nama Produk, dan Nomor BPOM.");
      return;
    }

    var existingIndex = AppState.products.findIndex(function(p) { return p.product_id === id; });

    var productObj = {
      product_id: id,
      brand_name: brand,
      product_name: name,
      product_image: image,
      category: category,
      price: price,
      main_ingredients: ingredients,
      ingredient_functions: {},
      benefits: benefits.length > 0 ? benefits : ["Perawatan kulit optimal teruji"],
      suitable_skin_types: ["normal", "kering", "berminyak", "kombinasi", "sensitif"],
      skin_concerns: ["kusam", "jerawat", "kering_dehidrasi"],
      usage_instructions: instructions || "Gunakan secara rutin pada wajah bersih pagi dan malam.",
      bpom_number: bpom,
      product_description: desc || name,
      purchase_link: link || "https://shopee.co.id",
      is_local: true
    };

    if (existingIndex !== -1) {
      // Update
      AppState.products[existingIndex] = productObj;
      alert("Data produk berhasil diperbarui!");
    } else {
      // Tambah baru
      AppState.products.unshift(productObj);
      alert("Produk baru berhasil ditambahkan!");
    }

    saveProductsToStorage();
    renderAdminProductTable();
    resetProductForm();
  }

  function resetProductForm() {
    AppState.editingProductId = null;
    document.getElementById('admin-form-title').innerText = "Tambah / Edit Produk Skincare";
    document.getElementById('admin-product-form').reset();
    document.getElementById('form-prod-id').value = "lokal-" + Date.now();
  }

  function deleteProduct(productId) {
    if (!confirm("Apakah Anda yakin ingin menghapus produk ini dari database?")) return;
    AppState.products = AppState.products.filter(function(p) { return p.product_id !== productId; });
    saveProductsToStorage();
    renderAdminProductTable();
  }

  function resetDatabaseToDefault() {
    if (!confirm("Kembalikan database produk ke data bawaan resmi BPOM? Seluruh data modifikasi admin akan direset.")) return;
    AppState.products = window.SKINMATCH_DEFAULT_PRODUCTS || [];
    saveProductsToStorage();
    renderAdminProductTable();
    alert("Database berhasil direset ke data pabrikan resmi!");
  }

  function exportDatabaseJSON() {
    var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(AppState.products, null, 2));
    var downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "skinmatch_products_indonesia.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  function closeModal(modalId) {
    var m = document.getElementById(modalId);
    if (m) m.classList.remove('active');
  }

  // Toggle Fullscreen Mobile Mode
  function toggleDeviceFrame() {
    var device = document.getElementById('device-frame');
    if (device) {
      device.classList.toggle('fullscreen-mode');
    }
  }

  // Setup Event Listeners
  function setupEvents() {
    // Navigasi Bottom Tabs
    var navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(function(item) {
      item.addEventListener('click', function() {
        var tab = this.getAttribute('data-tab');
        if (tab) switchTab(tab);
      });
    });

    // Quiz Options (Skin Type)
    var typeBtns = document.querySelectorAll('.quiz-type-btn');
    typeBtns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        typeBtns.forEach(function(b) { b.classList.remove('selected'); });
        this.classList.add('selected');
        AppState.userProfile.skinType = this.getAttribute('data-type');
        saveUserProfileToStorage();
      });
    });

    // Quiz Concerns Chips (Multi Select)
    var concernChips = document.querySelectorAll('.quiz-concern-chip');
    concernChips.forEach(function(chip) {
      chip.addEventListener('click', function() {
        var c = this.getAttribute('data-concern');
        var idx = AppState.userProfile.skinConcerns.indexOf(c);
        if (idx === -1) {
          AppState.userProfile.skinConcerns.push(c);
          this.classList.add('selected');
        } else {
          AppState.userProfile.skinConcerns.splice(idx, 1);
          this.classList.remove('selected');
        }
        saveUserProfileToStorage();
      });
    });

    // Quiz Sensitivity
    var sensBtns = document.querySelectorAll('.quiz-sens-btn');
    sensBtns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        sensBtns.forEach(function(b) { b.classList.remove('selected'); });
        this.classList.add('selected');
        AppState.userProfile.sensitivity = this.getAttribute('data-sens');
        saveUserProfileToStorage();
      });
    });

    // Start Analysis Button
    var startBtn = document.getElementById('btn-start-analysis');
    if (startBtn) {
      startBtn.addEventListener('click', function() {
        switchTab('tab-recommendations');
      });
    }

    // Catalog Search Input
    var searchInput = document.getElementById('catalog-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', function() {
        AppState.searchQuery = this.value;
        renderCatalogProducts();
      });
    }

    // Catalog Category Filter Chips
    var catChips = document.querySelectorAll('.cat-filter-chip');
    catChips.forEach(function(chip) {
      chip.addEventListener('click', function() {
        catChips.forEach(function(c) { c.classList.remove('active'); });
        this.classList.add('active');
        AppState.activeCategoryFilter = this.getAttribute('data-cat');
        renderCatalogProducts();
      });
    });

    // Catalog Skin Type Dropdown Filter
    var catSkinFilter = document.getElementById('catalog-skin-filter');
    if (catSkinFilter) {
      catSkinFilter.addEventListener('change', function() {
        AppState.activeSkinTypeFilter = this.value;
        renderCatalogProducts();
      });
    }

    // Catalog Concern Dropdown Filter
    var catConcernFilter = document.getElementById('catalog-concern-filter');
    if (catConcernFilter) {
      catConcernFilter.addEventListener('change', function() {
        AppState.activeConcernFilter = this.value;
        renderCatalogProducts();
      });
    }

    // Catalog Sort Filter
    var catSortFilter = document.getElementById('catalog-sort-filter');
    if (catSortFilter) {
      catSortFilter.addEventListener('change', function() {
        AppState.activeSort = this.value;
        renderCatalogProducts();
      });
    }

    // Catalog Price Range
    var priceRange = document.getElementById('catalog-price-range');
    var priceDisplay = document.getElementById('catalog-price-val');
    if (priceRange) {
      priceRange.addEventListener('input', function() {
        AppState.maxPrice = parseInt(this.value, 10);
        if (priceDisplay) priceDisplay.innerText = formatRupiah(AppState.maxPrice);
        renderCatalogProducts();
      });
    }

    // Brand Page Filters
    var brandSkinFilter = document.getElementById('brand-page-filter-skin');
    if (brandSkinFilter) {
      brandSkinFilter.addEventListener('change', renderBrandsList);
    }

    // Admin Form Submit
    var adminForm = document.getElementById('admin-product-form');
    if (adminForm) {
      adminForm.addEventListener('submit', saveProductForm);
    }

    // Close Modal on Overlay Click
    var modalOverlays = document.querySelectorAll('.modal-overlay');
    modalOverlays.forEach(function(modal) {
      modal.addEventListener('click', function(e) {
        if (e.target === this) {
          this.classList.remove('active');
        }
      });
    });
  }

  // Update Clock di Status Bar
  function updateStatusBarClock() {
    var clockEl = document.getElementById('status-bar-clock');
    if (clockEl) {
      var d = new Date();
      var hours = String(d.getHours()).padStart(2, '0');
      var mins = String(d.getMinutes()).padStart(2, '0');
      clockEl.innerText = hours + ':' + mins;
    }
  }

  // Public Interface
  window.SkinMatchApp = {
    init: function() {
      initDatabase();
      setupEvents();
      updateStatusBarClock();
      setInterval(updateStatusBarClock, 30000);
      switchTab('tab-home');
      resetProductForm();
    },
    switchTab: switchTab,
    openProductDetail: openProductDetail,
    openBrandDetailModal: openBrandDetailModal,
    openBrandEducationModal: openBrandEducationModal,
    openAdminModal: openAdminModal,
    openCompareModal: openCompareModal,
    toggleFavorite: toggleFavorite,
    toggleCompare: toggleCompare,
    editProduct: editProduct,
    deleteProduct: deleteProduct,
    resetProductForm: resetProductForm,
    resetDatabaseToDefault: resetDatabaseToDefault,
    exportDatabaseJSON: exportDatabaseJSON,
    closeModal: closeModal,
    toggleDeviceFrame: toggleDeviceFrame
  };

  // Launch on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.SkinMatchApp.init);
  } else {
    window.SkinMatchApp.init();
  }
})();
