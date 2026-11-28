// Toggle navigasi mobile
const mobileToggle = document.getElementById("mobileToggle");
const navMenu = document.getElementById("navMenu");

if (mobileToggle && navMenu) {
  mobileToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    mobileToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

// Efek 3D Tilt & Sheen pada Kartu ATM saat di-hover
const atmCard = document.getElementById("atmCard");
const atmSheen = document.getElementById("atmSheen");

if (atmCard) {
  atmCard.addEventListener("mousemove", (event) => {
    const rect = atmCard.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -9;
    const rotateY = ((x - centerX) / centerX) * 11;

    atmCard.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;

    if (atmSheen) {
      const percentX = (x / rect.width) * 100;
      const percentY = (y / rect.height) * 100;
      atmSheen.style.background = `radial-gradient(circle at ${percentX}% ${percentY}%, rgba(56, 189, 248, 0.28), transparent 60%)`;
    }
  });

  atmCard.addEventListener("mouseleave", () => {
    atmCard.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0)";
  });
}
// ================= HALAMAN SIMPANAN INTERAKSI =================
const copyAccountBtn = document.getElementById("copyAccountBtn");
const accountNumberText = document.getElementById("accountNumberText");
const copyToast = document.getElementById("copyToast");

if (copyAccountBtn && accountNumberText) {
  copyAccountBtn.addEventListener("click", async () => {
    const accNum = accountNumberText.textContent.trim();
    try {
      await navigator.clipboard.writeText(accNum);
    } catch (_) {
      // Fallback jika izin clipboard dibatasi
    }
    if (copyToast) {
      copyToast.classList.add("is-visible");
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => {
        copyToast.classList.remove("is-visible");
      }, 2200);
    }
  });
}

// Data Detail Produk Simpanan
const savingsProducts = {
  pelajar: {
    badge: "PELAJAR TK – KULIAH",
    title: "Tabungan Samudana Pelajar",
    summary:
      "Dirancang khusus untuk pelajar dan mahasiswa agar terbiasa menabung tanpa potongan biaya admin bulanan.",
    benefits: [
      "Setoran awal ringan mulai Rp 5.000 dengan saldo minimum Rp 0",
      "Gratis biaya administrasi bulanan dan gratis transfer BI-FAST",
      "Suku bunga kompetitif 1.00% p.a. per tahun dengan kartu debit khusus pelajar",
    ],
    defaultDeposit: 20000,
    openingFee: 20000,
  },
  umum: {
    badge: "UMUM & POPULER",
    title: "Tabungan Samudana Umum",
    summary:
      "Rekening transaksi harian serba cepat dengan dukungan kartu debit fisik & virtual yang langsung aktif.",
    benefits: [
      "Setoran awal Rp 50.000 dengan saldo minimum Rp 20.000",
      "Gratis transfer BI-FAST tanpa kuota dan dukungan QRIS instan",
      "Suku bunga tabungan 0.50% p.a. per tahun",
    ],
    defaultDeposit: 50000,
    openingFee: 0,
  },
  giro: {
    badge: "BISNIS & UMKM",
    title: "Giro Samudana",
    summary:
      "Solusi arus kas operasional usaha dan UMKM dengan fasilitas Cek, Bilyet Giro, dan multi-otorisasi.",
    benefits: [
      "Setoran awal Rp 500.000 dengan jasa giro 1% per tahun",
      "Mendukung transaksi Cek, Bilyet Giro, serta Internet Banking Bisnis",
      "Laporan mutasi real-time untuk mempermudah pembukuan usaha",
    ],
    defaultDeposit: 500000,
    openingFee: 25000,
  },
  deposito: {
    badge: "IMBAL HASIL OPTIMAL",
    title: "Deposito Samudana",
    summary:
      "Simpanan berjangka dengan pilihan tenor 1, 3, 6, hingga 12 bulan dan bilyet deposito digital instan.",
    benefits: [
      "Penempatan mulai Rp 1.000.000 dengan suku bunga hingga 3.75% p.a.",
      "Tersedia fitur perpanjangan otomatis (Automatic Roll Over / ARO)",
      "Dijamin LPS sesuai ketentuan yang berlaku",
    ],
    defaultDeposit: 1000000,
    openingFee: 0,
  },
};

const productModal = document.getElementById("productModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalProductBadge = document.getElementById("modalProductBadge");
const modalProductTitle = document.getElementById("modalProductTitle");
const modalProductSummary = document.getElementById("modalProductSummary");
const modalProductBenefits = document.getElementById("modalProductBenefits");
const selectProductForFormBtn = document.getElementById("selectProductForFormBtn");
const productSelect = document.getElementById("productSelect");
const initialDepositInput = document.getElementById("initialDeposit");
const openingFeeInput = document.getElementById("openingFee");

let activeModalProductKey = "pelajar";

function syncProductDefaults(key) {
  const item = savingsProducts[key];
  if (!item || !initialDepositInput || !openingFeeInput) return;
  initialDepositInput.value = item.defaultDeposit;
  openingFeeInput.value = item.openingFee;
}

document.querySelectorAll(".sav-detail-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.getAttribute("data-product");
    const item = savingsProducts[key];
    if (!item || !productModal) return;

    activeModalProductKey = key;
    modalProductBadge.textContent = item.badge;
    modalProductTitle.textContent = item.title;
    modalProductSummary.textContent = item.summary;
    modalProductBenefits.innerHTML = item.benefits
      .map((benefit) => `<li>${benefit}</li>`)
      .join("");

    productModal.hidden = false;
  });
});

if (closeModalBtn && productModal) {
  closeModalBtn.addEventListener("click", () => {
    productModal.hidden = true;
  });

  productModal.addEventListener("click", (event) => {
    if (event.target === productModal) {
      productModal.hidden = true;
    }
  });
}

if (selectProductForFormBtn && productSelect) {
  selectProductForFormBtn.addEventListener("click", () => {
    productSelect.value = activeModalProductKey;
    syncProductDefaults(activeModalProductKey);
    productModal.hidden = true;
    document.getElementById("form-simulasi")?.scrollIntoView({ behavior: "smooth" });
  });
}

if (productSelect) {
  productSelect.addEventListener("change", (event) => {
    syncProductDefaults(event.target.value);
  });
}

const accountSimForm = document.getElementById("accountSimForm");
const simResultAlert = document.getElementById("simResultAlert");

if (accountSimForm && simResultAlert) {
  accountSimForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("fullName").value.trim();
    const nik = document.getElementById("nikInput").value.trim();
    const productLabel =
      productSelect.options[productSelect.selectedIndex]?.text || "Tabungan Samudana";
    const depositVal = Number(initialDepositInput.value || 0).toLocaleString("id-ID");

    if (nik.length !== 16 || !/^\d+$/.test(nik)) {
      simResultAlert.hidden = false;
      simResultAlert.style.background = "#fef2f2";
      simResultAlert.style.borderColor = "#fecaca";
      simResultAlert.style.color = "#991b1b";
      simResultAlert.textContent = "NIK harus terdiri dari 16 digit angka sesuai KTP.";
      return;
    }

    simResultAlert.hidden = false;
    simResultAlert.style.background = "#ecfdf5";
    simResultAlert.style.borderColor = "#a7f3d0";
    simResultAlert.style.color = "#065f46";
    simResultAlert.innerHTML = `Simulasi pengajuan <strong>${productLabel}</strong> atas nama <strong>${name}</strong> dengan setoran awal <strong>Rp ${depositVal}</strong> berhasil diverifikasi.`;
  });
}