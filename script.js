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
// ================= 6. STATE GLOBAL SALDO & NOTIFIKASI SAMUDANA =================
const SAMUDANA_STORAGE_KEY = "samudana_app_state_v1";

const defaultAppState = {
  accounts: {
    utama: {
      name: "Tabungan Samudana Utama",
      number: "8801-2938-4756",
      balance: 12500000,
    },
    pelajar: {
      name: "Tabungan Samudana Pelajar",
      number: "8801-7741-0921",
      balance: 1850000,
    },
    giro: {
      name: "Giro Samudana Bisnis",
      number: "8802-5510-3389",
      balance: 45000000,
    },
  },
  dailyLimit: {
    bifast: 50000000,
    internal: 100000000,
  },
  transactions: [],
  notifications: [
    {
      id: "init-1",
      title: "Selamat Datang di Bank Samudana",
      message: "Rekening utama Anda aktif dan siap digunakan untuk transaksi 24/7.",
      time: "Hari ini",
      unread: true,
    },
  ],
};

function loadSamudanaState() {
  try {
    const raw = localStorage.getItem(SAMUDANA_STORAGE_KEY);
    if (!raw) return structuredClone(defaultAppState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultAppState),
      ...parsed,
      accounts: { ...structuredClone(defaultAppState.accounts), ...(parsed.accounts || {}) },
      dailyLimit: { ...structuredClone(defaultAppState.dailyLimit), ...(parsed.dailyLimit || {}) },
    };
  } catch (_) {
    return structuredClone(defaultAppState);
  }
}

function saveSamudanaState(state) {
  localStorage.setItem(SAMUDANA_STORAGE_KEY, JSON.stringify(state));
}

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function syncHeaderBalanceUI() {
  const state = loadSamudanaState();
  const mainBalance = state.accounts.utama.balance;
  document.querySelectorAll(".user-balance, #headerUserBalance").forEach((el) => {
    el.textContent = "Saldo: " + formatRupiah(mainBalance);
  });
}

syncHeaderBalanceUI();

// ================= 7. DROPDOWN MENU LAYANAN DIGITAL =================
const digitalDropdown = document.getElementById("digitalDropdown");
const digitalDropdownBtn = document.getElementById("digitalDropdownBtn");

if (digitalDropdown && digitalDropdownBtn) {
  digitalDropdownBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = digitalDropdown.classList.toggle("is-open");
    digitalDropdownBtn.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("click", (event) => {
    if (!digitalDropdown.contains(event.target)) {
      digitalDropdown.classList.remove("is-open");
      digitalDropdownBtn.setAttribute("aria-expanded", "false");
    }
  });
}

// ================= 8. LOGIKA DINAMIS HALAMAN TRANSFER DANA =================
const transferForm = document.getElementById("transferForm");

if (transferForm) {
  let transferMode = "bifast"; // "bifast" | "internal"
  let selectedNominal = 500000;
  let verifiedName = "VEPI WARDA";

  const mockRecipients = {
    "1234567890": "VEPI WARDA",
    "880129384756": "ARYA W. PRATAMA",
    "880177410921": "RIANDIKA RAHMAT APRIAJI",
    "0987654321": "NADIA PUTRI RAMADHANI",
    "5566778899": "ADITYA PRATAMA",
  };

  const modeInternalBtn = document.getElementById("modeInternalBtn");
  const modeBifastBtn = document.getElementById("modeBifastBtn");
  const sourceAccountSelect = document.getElementById("sourceAccountSelect");
  const targetBankSelect = document.getElementById("targetBankSelect");
  const channelBadgeText = document.getElementById("channelBadgeText");
  const recipientAccountInput = document.getElementById("recipientAccountInput");
  const clearRecipientBtn = document.getElementById("clearRecipientBtn");
  const checkRecipientBtn = document.getElementById("checkRecipientBtn");
  const verifiedRecipientBox = document.getElementById("verifiedRecipientBox");
  const verifiedRecipientName = document.getElementById("verifiedRecipientName");
  const verifiedRecipientBank = document.getElementById("verifiedRecipientBank");
  const transferAmountInput = document.getElementById("transferAmountInput");
  const transferNoteInput = document.getElementById("transferNoteInput");
  const noteCharCounter = document.getElementById("noteCharCounter");
  const feeDescriptionText = document.getElementById("feeDescriptionText");
  const totalDebitText = document.getElementById("totalDebitText");
  const limitHelperText = document.getElementById("limitHelperText");
  const transferErrorBox = document.getElementById("transferErrorBox");

  const summaryAccountName = document.getElementById("summaryAccountName");
  const summaryAccountNum = document.getElementById("summaryAccountNum");
  const summaryBalanceText = document.getElementById("summaryBalanceText");
  const summaryChannelPill = document.getElementById("summaryChannelPill");
  const summaryLimitText = document.getElementById("summaryLimitText");

  function getAdminFee() {
    return transferMode === "internal" ? 0 : 2500;
  }

  function refreshSourceOptions() {
    const state = loadSamudanaState();
    Array.from(sourceAccountSelect.options).forEach((opt) => {
      const acc = state.accounts[opt.value];
      if (acc) {
        opt.textContent = `${acc.name} — ${acc.number} (Saldo: ${formatRupiah(acc.balance)})`;
      }
    });
  }

  function updateTransferCalculations() {
    const state = loadSamudanaState();
    const accKey = sourceAccountSelect.value;
    const activeAcc = state.accounts[accKey];
    const adminFee = getAdminFee();
    const limitLeft = state.dailyLimit[transferMode];
    const totalDebit = selectedNominal + adminFee;

    summaryAccountName.textContent = activeAcc.name;
    summaryAccountNum.textContent = activeAcc.number;
    summaryBalanceText.textContent = formatRupiah(activeAcc.balance);
    summaryChannelPill.textContent = transferMode === "internal" ? "SESAMA" : "BI-FAST";
    summaryLimitText.textContent = formatRupiah(limitLeft);

    feeDescriptionText.textContent =
      transferMode === "internal"
        ? "Biaya Admin Sesama Samudana: Rp 0"
        : "Biaya Admin BI-FAST: Rp 2.500";

    totalDebitText.textContent = formatRupiah(totalDebit);
    limitHelperText.textContent =
      transferMode === "internal"
        ? `Maksimal limit transfer harian ${formatRupiah(limitLeft)}/hari sesama Bank Samudana.`
        : `Maksimal limit transfer harian ${formatRupiah(limitLeft)}/hari via kanal BI-FAST.`;
  }

  function setTransferMode(mode) {
    transferMode = mode;
    const isInternal = mode === "internal";

    modeInternalBtn.classList.toggle("is-active", isInternal);
    modeInternalBtn.setAttribute("aria-selected", String(isInternal));
    modeBifastBtn.classList.toggle("is-active", !isInternal);
    modeBifastBtn.setAttribute("aria-selected", String(!isInternal));

    if (isInternal) {
      targetBankSelect.innerHTML = `<option value="Samudana">Bank Samudana (Sesama Bank)</option>`;
      channelBadgeText.textContent = "Gratis Instan";
    } else {
      targetBankSelect.innerHTML = `
        <option value="BCA">Bank Central Asia (BCA)</option>
        <option value="Mandiri">Bank Mandiri</option>
        <option value="BRI">Bank Rakyat Indonesia (BRI)</option>
        <option value="BNI">Bank Negara Indonesia (BNI)</option>
        <option value="BSI">Bank Syariah Indonesia (BSI)</option>
        <option value="CIMB">CIMB Niaga</option>
      `;
      channelBadgeText.textContent = "BI-FAST Realtime";
    }

    verifiedRecipientBank.textContent = `(Terverifikasi ${targetBankSelect.value})`;
    updateTransferCalculations();
  }

  modeInternalBtn.addEventListener("click", () => setTransferMode("internal"));
  modeBifastBtn.addEventListener("click", () => setTransferMode("bifast"));
  sourceAccountSelect.addEventListener("change", updateTransferCalculations);

  targetBankSelect.addEventListener("change", () => {
    verifiedRecipientBank.textContent = `(Terverifikasi ${targetBankSelect.value})`;
  });

  // Cek Nama Penerima
  checkRecipientBtn.addEventListener("click", () => {
    const rawAcc = recipientAccountInput.value.replace(/\D/g, "");
    if (rawAcc.length < 8) {
      transferErrorBox.hidden = false;
      transferErrorBox.textContent = "Nomor rekening tujuan minimal 8 digit angka.";
      verifiedRecipientBox.style.display = "none";
      return;
    }

    transferErrorBox.hidden = true;
    verifiedName = mockRecipients[rawAcc] || "NASABAH TERVERIFIKASI";
    verifiedRecipientName.textContent = verifiedName;
    verifiedRecipientBank.textContent = `(Terverifikasi ${targetBankSelect.value})`;
    verifiedRecipientBox.style.display = "inline-flex";
  });

  clearRecipientBtn.addEventListener("click", () => {
    recipientAccountInput.value = "";
    verifiedRecipientBox.style.display = "none";
    recipientAccountInput.focus();
  });

  // Format input nominal otomatis dengan titik ribuan
  transferAmountInput.addEventListener("input", () => {
    const digits = transferAmountInput.value.replace(/\D/g, "");
    selectedNominal = Number(digits || 0);
    transferAmountInput.value = selectedNominal > 0 ? selectedNominal.toLocaleString("id-ID") : "";

    document.querySelectorAll(".nominal-chip").forEach((chip) => {
      chip.classList.toggle("is-selected", Number(chip.dataset.nominal) === selectedNominal);
    });

    updateTransferCalculations();
  });

  // Tombol cepat nominal
  document.querySelectorAll(".nominal-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      selectedNominal = Number(chip.dataset.nominal);
      transferAmountInput.value = selectedNominal.toLocaleString("id-ID");
      document.querySelectorAll(".nominal-chip").forEach((c) => c.classList.remove("is-selected"));
      chip.classList.add("is-selected");
      updateTransferCalculations();
    });
  });

  // Counter karakter catatan
  transferNoteInput.addEventListener("input", () => {
    noteCharCounter.textContent = `${transferNoteInput.value.length}/50 karakter`;
  });

  // Modal Konfirmasi
  const confirmModal = document.getElementById("confirmTransferModal");
  const cancelConfirmBtn = document.getElementById("cancelConfirmBtn");
  const executeTransferBtn = document.getElementById("executeTransferBtn");

  transferForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const state = loadSamudanaState();
    const accKey = sourceAccountSelect.value;
    const activeAcc = state.accounts[accKey];
    const adminFee = getAdminFee();
    const totalDebit = selectedNominal + adminFee;
    const rawAcc = recipientAccountInput.value.replace(/\D/g, "");

    if (rawAcc.length < 8) {
      transferErrorBox.hidden = false;
      transferErrorBox.textContent = "Masukkan nomor rekening tujuan yang valid (minimal 8 digit).";
      return;
    }

    if (selectedNominal < 10000) {
      transferErrorBox.hidden = false;
      transferErrorBox.textContent = "Nominal transfer minimal adalah Rp 10.000.";
      return;
    }

    if (totalDebit > activeAcc.balance) {
      transferErrorBox.hidden = false;
      transferErrorBox.textContent = `Saldo ${activeAcc.name} tidak mencukupi untuk total debit ${formatRupiah(totalDebit)}.`;
      return;
    }

    if (selectedNominal > state.dailyLimit[transferMode]) {
      transferErrorBox.hidden = false;
      transferErrorBox.textContent = "Nominal melebihi sisa limit harian transaksi Anda.";
      return;
    }

    transferErrorBox.hidden = true;

    document.getElementById("confRecipientName").textContent = verifiedName;
    document.getElementById("confBankAcc").textContent = `${targetBankSelect.value} — ${rawAcc}`;
    document.getElementById("confNominal").textContent = formatRupiah(selectedNominal);
    document.getElementById("confFee").textContent = formatRupiah(adminFee);
    document.getElementById("confNote").textContent = transferNoteInput.value.trim() || "-";
    document.getElementById("confTotal").textContent = formatRupiah(totalDebit);

    confirmModal.hidden = false;
  });

  cancelConfirmBtn.addEventListener("click", () => {
    confirmModal.hidden = true;
  });

  executeTransferBtn.addEventListener("click", () => {
    const state = loadSamudanaState();
    const accKey = sourceAccountSelect.value;
    const adminFee = getAdminFee();
    const totalDebit = selectedNominal + adminFee;
    const rawAcc = recipientAccountInput.value.replace(/\D/g, "");

    // Potong saldo & limit harian
    state.accounts[accKey].balance -= totalDebit;
    state.dailyLimit[transferMode] -= selectedNominal;

    // Simpan ke riwayat transaksi & notifikasi
    const nowLabel = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    state.transactions.unshift({
      id: "TRX-" + Date.now(),
      type: "Transfer Dana",
      title: `Transfer ke ${verifiedName} (${targetBankSelect.value})`,
      account: state.accounts[accKey].name,
      amount: -totalDebit,
      note: transferNoteInput.value.trim() || "-",
      date: `Hari ini, ${nowLabel}`,
      status: "Berhasil",
    });

    state.notifications.unshift({
      id: "NOTIF-" + Date.now(),
      title: "Transfer Dana Berhasil",
      message: `Kirim ${formatRupiah(selectedNominal)} ke ${verifiedName} (${targetBankSelect.value} ${rawAcc}) berhasil diproses.`,
      time: `Baru saja (${nowLabel})`,
      unread: true,
    });

    saveSamudanaState(state);
    refreshSourceOptions();
    updateTransferCalculations();
    syncHeaderBalanceUI();

    confirmModal.hidden = true;
    alert(`Transfer sebesar ${formatRupiah(selectedNominal)} ke ${verifiedName} berhasil! Saldo dan notifikasi Anda telah diperbarui.`);
  });

  // Inisialisasi awal saat halaman dibuka
  refreshSourceOptions();
  updateTransferCalculations();
}