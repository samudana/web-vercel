// ================= 1. MENU NAVIGASI MOBILE =================
const mobileToggle = document.getElementById("mobileToggle");
const navMenu = document.getElementById("navMenu");

if (mobileToggle && navMenu) {
  mobileToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    mobileToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

// ================= 2. EFEK 3D TILT KARTU ATM (HALAMAN BERANDA) =================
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

// ================= 3. SALIN NOMOR REKENING (HALAMAN SIMPANAN) =================
const copyAccountBtn = document.getElementById("copyAccountBtn");
const accountNumberText = document.getElementById("accountNumberText");
const copyToast = document.getElementById("copyToast");

if (copyAccountBtn && accountNumberText) {
  copyAccountBtn.addEventListener("click", async () => {
    const accNum = accountNumberText.textContent.trim();
    try {
      await navigator.clipboard.writeText(accNum);
    } catch (_) {
      // Abaikan jika browser membatasi clipboard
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

// ================= 4. POP-UP DETAIL PER PRODUK SIMPANAN =================
const detailModalMap = {
  pelajar: "modalPelajar",
  umum: "modalUmum",
  giro: "modalGiro",
  deposito: "modalDeposito",
};

function openDetailModal(modalId) {
  const targetModal = document.getElementById(modalId);
  if (!targetModal) return;
  targetModal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeDetailModal(targetModal) {
  if (!targetModal) return;
  targetModal.hidden = true;
  document.body.style.overflow = "";
}

// Klik tombol "Lihat Detail" -> buka modal yang sesuai
document.querySelectorAll(".sav-detail-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const productKey = btn.getAttribute("data-product");
    const modalId = detailModalMap[productKey];
    if (modalId) {
      openDetailModal(modalId);
    }
  });
});

// Klik tombol X -> tutup modal
document.querySelectorAll("[data-close-modal]").forEach((closeBtn) => {
  closeBtn.addEventListener("click", () => {
    const modalId = closeBtn.getAttribute("data-close-modal");
    closeDetailModal(document.getElementById(modalId));
  });
});

// Klik area gelap di luar kotak modal -> tutup modal
document.querySelectorAll(".detail-modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) {
      closeDetailModal(backdrop);
    }
  });
});

// Tekan tombol Escape -> tutup modal yang terbuka
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document
      .querySelectorAll(".detail-modal-backdrop:not([hidden])")
      .forEach((openModal) => {
        closeDetailModal(openModal);
      });
  }
});

// ================= 5. FORMULIR SIMULASI PEMBUKAAN REKENING =================
const productDefaults = {
  pelajar: { defaultDeposit: 20000, openingFee: 20000 },
  umum: { defaultDeposit: 50000, openingFee: 0 },
  giro: { defaultDeposit: 500000, openingFee: 25000 },
  deposito: { defaultDeposit: 1000000, openingFee: 0 },
};

const productSelect = document.getElementById("productSelect");
const initialDepositInput = document.getElementById("initialDeposit");
const openingFeeInput = document.getElementById("openingFee");

function syncProductDefaults(key) {
  const item = productDefaults[key];
  if (!item || !initialDepositInput || !openingFeeInput) return;
  initialDepositInput.value = item.defaultDeposit;
  openingFeeInput.value = item.openingFee;
}

if (productSelect) {
  productSelect.addEventListener("change", (event) => {
    syncProductDefaults(event.target.value);
  });
}

// Tombol "Pilih Produk Ini" dari dalam modal detail (jika nanti dipakai)
document.querySelectorAll("[data-select-product]").forEach((selectBtn) => {
  selectBtn.addEventListener("click", () => {
    const productKey = selectBtn.getAttribute("data-select-product");
    if (productSelect && productDefaults[productKey]) {
      productSelect.value = productKey;
      syncProductDefaults(productKey);
    }
    const parentModal = selectBtn.closest(".detail-modal-backdrop");
    closeDetailModal(parentModal);
    document
      .getElementById("form-simulasi")
      ?.scrollIntoView({ behavior: "smooth" });
  });
});

const accountSimForm = document.getElementById("accountSimForm");
const simResultAlert = document.getElementById("simResultAlert");

if (accountSimForm && simResultAlert) {
  accountSimForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("fullName").value.trim();
    const nik = document.getElementById("nikInput").value.trim();
    const productLabel =
      productSelect.options[productSelect.selectedIndex]?.text ||
      "Tabungan Samudana";
    const depositVal = Number(initialDepositInput.value || 0).toLocaleString(
      "id-ID",
    );

    if (nik.length !== 16 || !/^\d+$/.test(nik)) {
      simResultAlert.hidden = false;
      simResultAlert.style.background = "#fef2f2";
      simResultAlert.style.borderColor = "#fecaca";
      simResultAlert.style.color = "#991b1b";
      simResultAlert.textContent =
        "NIK harus terdiri dari 16 digit angka sesuai KTP.";
      return;
    }

    simResultAlert.hidden = false;
    simResultAlert.style.background = "#ecfdf5";
    simResultAlert.style.borderColor = "#a7f3d0";
    simResultAlert.style.color = "#065f46";
    simResultAlert.innerHTML = `Simulasi pengajuan <strong>${productLabel}</strong> atas nama <strong>${name}</strong> dengan setoran awal <strong>Rp ${depositVal}</strong> berhasil diverifikasi.`;
  });
}
