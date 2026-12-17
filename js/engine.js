// SkinMatch - AI Skincare Recommendation Engine
// Didesain khusus untuk formulasi skincare lokal Indonesia beriklim tropis

window.SkinMatchEngine = {
  // Database pengetahuan bahan aktif klinis dan kesesuaian masalah kulit
  ingredientSynergy: {
    jerawat: [
      { name: "Salicylic Acid", weight: 12, reason: "BHA penetrasi pori melarutkan sebum penyumbat" },
      { name: "Tea Tree", weight: 10, reason: "Antibakteri alami melawan C. acnes" },
      { name: "Centella Asiatica", weight: 9, reason: "Meredakan pembengkakan dan inflamasi jerawat" },
      { name: "Mugwort", weight: 8, reason: "Menenangkan peradangan kulit kemerahan" },
      { name: "Zinc", weight: 8, reason: "Mengontrol hiperaktivitas kelenjar sebasea" },
      { name: "Sulfur", weight: 7, reason: "Mengeringkan nanah jerawat aktif" },
      { name: "Calamine", weight: 7, reason: "Meredakan rasa gatal dan iritasi" },
      { name: "Succinic Acid", weight: 9, reason: "Alternatif eksfoliasi lembut anti-jerawat" }
    ],
    bekas_jerawat: [
      { name: "Niacinamide", weight: 12, reason: "Menghambat transfer melanosom untuk pudarkan noda" },
      { name: "Alpha Arbutin", weight: 12, reason: "Inhibitor tirosinase kuat untuk noda PIH gelap" },
      { name: "Tranexamic Acid", weight: 11, reason: "Meredakan eritema kemerahan PIE dan flek" },
      { name: "Retinol", weight: 10, reason: "Mempercepat turnover sel kulit baru" },
      { name: "Bakuchiol", weight: 9, reason: "Alternatif alami regenerasi sel tanpa iritasi" },
      { name: "Vitamin C", weight: 9, reason: "Antioksidan pencerah rona kulit" },
      { name: "Glutathione", weight: 8, reason: "Antioksidan pencerah warna kulit merona" }
    ],
    kusam: [
      { name: "Niacinamide", weight: 11, reason: "Mencerahkan wajah lelah dan kusam" },
      { name: "Vitamin C", weight: 12, reason: "Meningkatkan kecerahan dan kilau alami kulit" },
      { name: "Alpha Arbutin", weight: 10, reason: "Meratakan warna kulit yang belang" },
      { name: "AHA", weight: 9, reason: "Mengangkat sel kulit mati penyebab kusam" },
      { name: "Glutathione", weight: 9, reason: "Mencerahkan dan mendetoksifikasi radikal bebas" },
      { name: "Licorice", weight: 8, reason: "Bahan botani alami pencerah kulit" }
    ],
    kering_dehidrasi: [
      { name: "Hyaluronic Acid", weight: 12, reason: "Menahan molekul air hingga 1000x bobotnya" },
      { name: "Ceramide", weight: 12, reason: "Mengisi celah lipid dan mengunci hidrasi kulit" },
      { name: "Panthenol", weight: 10, reason: "Pro-Vitamin B5 yang melembapkan mendalam" },
      { name: "Squalane", weight: 9, reason: "Emolien biomimetik menyerupai sebum alami" },
      { name: "Oat", weight: 8, reason: "Menenangkan dan melembapkan kulit kering kasar" },
      { name: "Polyglutamic Acid", weight: 10, reason: "Hidrasi intensif penahan kelembapan tinggi" }
    ],
    kemerahan: [
      { name: "Centella Asiatica", weight: 12, reason: "Bahan botani utama penyembuh iritasi" },
      { name: "Mugwort", weight: 11, reason: "Menenangkan pembuluh darah mikro kemerahan" },
      { name: "Bisabolol", weight: 10, reason: "Anti-iritasi aktif dari bunga Chamomile" },
      { name: "Allantoin", weight: 9, reason: "Menenangkan dan memperbaiki jaringan epitel" },
      { name: "Oat", weight: 9, reason: "Melegakan rasa perih dan panas pada kulit" },
      { name: "Ceramide", weight: 10, reason: "Memperbaiki integritas benteng barrier" }
    ],
    komedo: [
      { name: "Salicylic Acid", weight: 13, reason: "BHA larut minyak membersihkan sumbatan pori" },
      { name: "AHA", weight: 9, reason: "Mengikis sumbatan sel tanduk di permukaan" },
      { name: "Zinc", weight: 8, reason: "Menekan kelebihan sebum di area T-zone" },
      { name: "Tea Tree", weight: 7, reason: "Mencegah komedo terinfeksi menjadi jerawat" }
    ],
    pori_besar: [
      { name: "Niacinamide", weight: 11, reason: "Menjaga elastisitas dinding pori" },
      { name: "Zinc PCA", weight: 10, reason: "Menurunkan laju sekresi kelenjar sebum" },
      { name: "BHA", weight: 10, reason: "Menjaga pori tetap bersih dari kotoran" },
      { name: "Green Tea", weight: 8, reason: "Astrigent botani perapat pori-pori" }
    ],
    garis_halus: [
      { name: "Peptide", weight: 12, reason: "Sinyal pembentukan kolagen dan elastin" },
      { name: "Retinol", weight: 12, reason: "Gold standard peremajaan tekstur kulit" },
      { name: "Bakuchiol", weight: 10, reason: "Menghaluskan garis kerutan tanpa rasa perih" },
      { name: "Collagen", weight: 8, reason: "Meningkatkan kekenyalan dan elastisitas kulit" }
    ]
  },

  // Fungsi komputasi kesesuaian produk terhadap profil kulit pengguna
  analyzeAndRecommend: function(userProfile, productCatalog) {
    var self = this;
    var skinType = (userProfile.skinType || "normal").toLowerCase();
    var concerns = userProfile.skinConcerns || [];
    var sensitivity = userProfile.sensitivity || "sedang"; // rendah, sedang, tinggi
    var maxBudget = userProfile.maxBudget || Infinity;
    var preferredBrand = userProfile.preferredBrand || "all";
    var preferredCategory = userProfile.preferredCategory || "all";

    var scoredProducts = productCatalog.map(function(product) {
      var score = 40; // baseline score
      var reasons = [];
      var matchCount = 0;

      // 1. Kesesuaian Jenis Kulit (Bobot Maks: 25)
      var skinTypes = (product.suitable_skin_types || []).map(function(t) { return t.toLowerCase(); });
      if (skinTypes.indexOf(skinType) !== -1) {
        score += 25;
        reasons.push("Cocok optimal dengan jenis kulit " + skinType);
      } else if (skinTypes.indexOf("normal") !== -1 || skinTypes.indexOf("semua") !== -1) {
        score += 15;
      } else {
        score -= 15;
      }

      // 2. Evaluasi Masalah Kulit Utama (Bobot Maks: 25)
      var prodConcerns = product.skin_concerns || [];
      concerns.forEach(function(concern) {
        if (prodConcerns.indexOf(concern) !== -1) {
          score += 12;
          matchCount++;
          var labelConcern = self.formatConcernName(concern);
          reasons.push("Terbukti merawat masalah " + labelConcern);
        }
      });

      // 3. Sinergi Kandungan Aktif (Bobot Maks: 20)
      var prodIngredients = (product.main_ingredients || []).join(" ").toLowerCase();
      concerns.forEach(function(concern) {
        var synergies = self.ingredientSynergy[concern] || [];
        synergies.forEach(function(syn) {
          if (prodIngredients.indexOf(syn.name.toLowerCase()) !== -1) {
            score += Math.min(syn.weight, 8);
            if (reasons.length < 4) {
              reasons.push("Kandungan " + syn.name + ": " + syn.reason);
            }
          }
        });
      });

      // 4. Faktor Sensitivitas Kulit (Penyesuaian Khusus)
      if (sensitivity === "tinggi") {
        var isGentle = (product.product_description + " " + (product.main_ingredients || []).join(" ")).toLowerCase();
        if (isGentle.indexOf("centella") !== -1 || isGentle.indexOf("ceramide") !== -1 || isGentle.indexOf("oat") !== -1 || isGentle.indexOf("mugwort") !== -1) {
          score += 10;
          reasons.push("Kaya bahan penenang ramah kulit sensitif");
        }
        // Penurunan untuk eksfoliasi keras bila sensitivitas tinggi
        if (product.category === "Exfoliating Treatment" && prodIngredients.indexOf("5%") !== -1) {
          score -= 15;
        }
      }

      // 5. Filter Brand Preferensi (bila ada pilihan)
      if (preferredBrand !== "all" && product.brand_name.toLowerCase() !== preferredBrand.toLowerCase()) {
        score -= 30;
      }

      // 6. Filter Kategori Preferensi (bila ada pilihan)
      if (preferredCategory !== "all" && product.category !== preferredCategory) {
        score -= 50;
      }

      // 7. Filter Harga / Budget
      if (product.price && product.price > maxBudget) {
        score -= 25;
      }

      // Normalisasi Skor ke batas 0 - 99%
      score = Math.min(99, Math.max(20, Math.round(score)));

      return {
        product: product,
        matchScore: score,
        matchReasons: reasons.slice(0, 3),
        matchCount: matchCount
      };
    });

    // Urutkan berdasarkan Skor Tertinggi
    scoredProducts.sort(function(a, b) {
      return b.matchScore - a.matchScore;
    });

    // Buat Rekomendasi Rutinitas Langkah Demi Langkah (Step Routine)
    var routineSteps = {
      cleanser: scoredProducts.filter(function(p) { return p.product.category === "Facial Wash" || p.product.category === "Micellar Water"; })[0] || null,
      toner: scoredProducts.filter(function(p) { return p.product.category === "Toner" || p.product.category === "Essence"; })[0] || null,
      treatment: scoredProducts.filter(function(p) { return p.product.category === "Serum" || p.product.category === "Acne Treatment" || p.product.category === "Exfoliating Treatment"; })[0] || null,
      moisturizer: scoredProducts.filter(function(p) { return p.product.category === "Moisturizer"; })[0] || null,
      sunscreen: scoredProducts.filter(function(p) { return p.product.category === "Sunscreen"; })[0] || null,
      eyeCare: scoredProducts.filter(function(p) { return p.product.category === "Eye Cream"; })[0] || null
    };

    return {
      allRanked: scoredProducts,
      topMatches: scoredProducts.slice(0, 10),
      routineSteps: routineSteps,
      userSummary: {
        skinType: skinType,
        concerns: concerns,
        sensitivity: sensitivity
      }
    };
  },

  formatConcernName: function(c) {
    var dict = {
      jerawat: "Jerawat Aktif",
      bekas_jerawat: "Noda Bekas Jerawat (PIH/PIE)",
      kusam: "Kulit Kusam & Warna Tidak Merata",
      kering_dehidrasi: "Kulit Kering Dehidrasi",
      kemerahan: "Kemerahan & Iritasi Barrier",
      komedo: "Komedo & Pori Tersumbat",
      pori_besar: "Pori-Pori Membesar",
      garis_halus: "Garis Halus & Penuaan Dini"
    };
    return dict[c] || c;
  }
};
