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
      message:
        "Rekening utama Anda aktif dan siap digunakan untuk transaksi 24/7.",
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
      accounts: {
        ...structuredClone(defaultAppState.accounts),
        ...(parsed.accounts || {}),
      },
      dailyLimit: {
        ...structuredClone(defaultAppState.dailyLimit),
        ...(parsed.dailyLimit || {}),
      },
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

  // Sinkronkan saldo di header semua halaman
  document
    .querySelectorAll(".user-balance, #headerUserBalance")
    .forEach((el) => {
      el.textContent = "Saldo: " + formatRupiah(mainBalance);
    });

  // Sinkronkan saldo aktif rekening utama di halaman simpanan.html
  const simpananBalanceEl = document.getElementById("simpananActiveBalance");
  if (simpananBalanceEl) {
    simpananBalanceEl.textContent = formatRupiah(mainBalance);
  }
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
    11111: "RIANDIKA",
    22222: "SILVI",
    33333: "SITI FATIMAH",
    44444: "JENI",
    55555: "HAZIRAH",
  };

  const modeInternalBtn = document.getElementById("modeInternalBtn");
  const modeBifastBtn = document.getElementById("modeBifastBtn");
  const sourceAccountSelect = document.getElementById("sourceAccountSelect");
  const targetBankSelect = document.getElementById("targetBankSelect");
  const channelBadgeText = document.getElementById("channelBadgeText");
  const recipientAccountInput = document.getElementById(
    "recipientAccountInput",
  );
  const clearRecipientBtn = document.getElementById("clearRecipientBtn");
  const checkRecipientBtn = document.getElementById("checkRecipientBtn");
  const verifiedRecipientBox = document.getElementById("verifiedRecipientBox");
  const verifiedRecipientName = document.getElementById(
    "verifiedRecipientName",
  );
  const verifiedRecipientBank = document.getElementById(
    "verifiedRecipientBank",
  );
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
    summaryChannelPill.textContent =
      transferMode === "internal" ? "SESAMA" : "BI-FAST";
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
    if (rawAcc.length < 1) {
      transferErrorBox.hidden = false;
      transferErrorBox.textContent =
        "Masukkan nomor rekening tujuan terlebih dahulu.";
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
    transferAmountInput.value =
      selectedNominal > 0 ? selectedNominal.toLocaleString("id-ID") : "";

    document.querySelectorAll(".nominal-chip").forEach((chip) => {
      chip.classList.toggle(
        "is-selected",
        Number(chip.dataset.nominal) === selectedNominal,
      );
    });

    updateTransferCalculations();
  });

  // Tombol cepat nominal
  document.querySelectorAll(".nominal-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      selectedNominal = Number(chip.dataset.nominal);
      transferAmountInput.value = selectedNominal.toLocaleString("id-ID");
      document
        .querySelectorAll(".nominal-chip")
        .forEach((c) => c.classList.remove("is-selected"));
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

    if (rawAcc.length < 1) {
      transferErrorBox.hidden = false;
      transferErrorBox.textContent =
        "Masukkan nomor rekening tujuan yang valid.";
      return;
    }

    if (selectedNominal < 10000) {
      transferErrorBox.hidden = false;
      transferErrorBox.textContent =
        "Nominal transfer minimal adalah Rp 10.000.";
      return;
    }

    if (totalDebit > activeAcc.balance) {
      transferErrorBox.hidden = false;
      transferErrorBox.textContent = `Saldo ${activeAcc.name} tidak mencukupi untuk total debit ${formatRupiah(totalDebit)}.`;
      return;
    }

    if (selectedNominal > state.dailyLimit[transferMode]) {
      transferErrorBox.hidden = false;
      transferErrorBox.textContent =
        "Nominal melebihi sisa limit harian transaksi Anda.";
      return;
    }

    transferErrorBox.hidden = true;

    document.getElementById("confRecipientName").textContent = verifiedName;
    document.getElementById("confBankAcc").textContent =
      `${targetBankSelect.value} — ${rawAcc}`;
    document.getElementById("confNominal").textContent =
      formatRupiah(selectedNominal);
    document.getElementById("confFee").textContent = formatRupiah(adminFee);
    document.getElementById("confNote").textContent =
      transferNoteInput.value.trim() || "-";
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
    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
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
    alert(
      `Transfer sebesar ${formatRupiah(selectedNominal)} ke ${verifiedName} berhasil! Saldo dan notifikasi Anda telah diperbarui.`,
    );
  });

  // Inisialisasi awal saat halaman dibuka
  refreshSourceOptions();
  updateTransferCalculations();
}
// ================= 9. LOGIKA DINAMIS PEMBAYARAN TAGIHAN =================
const billPaymentForm = document.getElementById("billPaymentForm");

if (billPaymentForm) {
  const billPresets = {
    pln: {
      serviceName: "Tagihan Listrik PLN Pascabayar",
      defaultId: "541209876543",
      customer: "BUDI SANTOSO",
      period: "November 2026",
      amount: 245000,
    },
    pdam: {
      serviceName: "Tagihan Air Bersih PDAM Tirta Musi",
      defaultId: "1100984512",
      customer: "RIANDIKA RAHMAT APRIAJI",
      period: "November 2026",
      amount: 118500,
    },
    bpjs: {
      serviceName: "Iuran BPJS Kesehatan Keluarga",
      defaultId: "0001482930192",
      customer: "SITI FATIMAH",
      period: "November 2026",
      amount: 150000,
    },
    wifi: {
      serviceName: "Tagihan Internet IndiHome Fiber 50 Mbps",
      defaultId: "122409182736",
      customer: "SILVI ANGGRAINI",
      period: "November 2026",
      amount: 335000,
    },
    pulsa: {
      serviceName: "Paket Data & Pulsa Pascabayar Telkomsel",
      defaultId: "081278901234",
      customer: "JENI SAFITRI",
      period: "November 2026",
      amount: 100000,
    },
    paylater: {
      serviceName: "Cicilan Samudana PayLater",
      defaultId: "99081234567",
      customer: "HAZIRAH PUTRI",
      period: "November 2026",
      amount: 420000,
    },
  };

  let activeBillCategory = "pln";
  let currentBillData = { ...billPresets.pln };

  const billActiveBalance = document.getElementById("billActiveBalance");
  const customerIdInput = document.getElementById("customerIdInput");
  const checkBillBtn = document.getElementById("checkBillBtn");
  const billServiceType = document.getElementById("billServiceType");
  const billCustomerName = document.getElementById("billCustomerName");
  const billPeriod = document.getElementById("billPeriod");
  const billNominal = document.getElementById("billNominal");
  const billTotalPayment = document.getElementById("billTotalPayment");
  const billErrorBox = document.getElementById("billErrorBox");

  function syncBillBalance() {
    const state = loadSamudanaState();
    billActiveBalance.textContent = formatRupiah(state.accounts.utama.balance);
  }

  function renderBillDetails() {
    billServiceType.textContent = currentBillData.serviceName;
    billCustomerName.textContent = currentBillData.customer;
    billPeriod.textContent = currentBillData.period;
    billNominal.textContent = formatRupiah(currentBillData.amount);
    billTotalPayment.textContent = formatRupiah(currentBillData.amount);
  }

  // Ganti Kategori Tagihan
  document.querySelectorAll(".bill-cat-card").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".bill-cat-card").forEach((c) => {
        c.classList.remove("is-active");
        c.setAttribute("aria-checked", "false");
      });
      card.classList.add("is-active");
      card.setAttribute("aria-checked", "true");

      activeBillCategory = card.dataset.category;
      const preset = billPresets[activeBillCategory];
      currentBillData = { ...preset };
      customerIdInput.value = preset.defaultId;
      billErrorBox.hidden = true;
      renderBillDetails();
    });
  });

  // Tombol Cek Tagihan
  checkBillBtn.addEventListener("click", () => {
    const cleanId = customerIdInput.value.replace(/\D/g, "");
    if (cleanId.length < 4) {
      billErrorBox.hidden = false;
      billErrorBox.textContent = "Nomor Pelanggan / ID Tagihan minimal 4 digit angka.";
      return;
    }

    billErrorBox.hidden = true;
    const preset = billPresets[activeBillCategory];

    // Variasi nominal & nama otomatis jika ID diubah dari default
    if (cleanId !== preset.defaultId) {
      const sampleNames = ["RIANDIKA RAHMAT APRIAJI", "SILVI ANGGRAINI", "SITI FATIMAH", "JENI SAFITRI", "HAZIRAH PUTRI"];
      const lastDigit = Number(cleanId.slice(-1));
      const dynamicAmount = 75000 + (Number(cleanId.slice(-3)) % 15) * 25000;
      currentBillData = {
        serviceName: preset.serviceName,
        customer: sampleNames[lastDigit % sampleNames.length],
        period: "November 2026",
        amount: dynamicAmount,
      };
    } else {
      currentBillData = { ...preset };
    }

    renderBillDetails();
  });

  // Modal Konfirmasi Pembayaran Tagihan
  const confirmBillModal = document.getElementById("confirmBillModal");
  const cancelBillConfirmBtn = document.getElementById("cancelBillConfirmBtn");
  const executeBillPaymentBtn = document.getElementById("executeBillPaymentBtn");

  billPaymentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const state = loadSamudanaState();
    const cleanId = customerIdInput.value.replace(/\D/g, "");

    if (cleanId.length < 4) {
      billErrorBox.hidden = false;
      billErrorBox.textContent = "Masukkan Nomor Pelanggan / ID Tagihan yang valid.";
      return;
    }

    if (currentBillData.amount > state.accounts.utama.balance) {
      billErrorBox.hidden = false;
      billErrorBox.textContent = "Saldo Tabungan Samudana Utama tidak mencukupi untuk pembayaran ini.";
      return;
    }

    billErrorBox.hidden = true;
    document.getElementById("confBillService").textContent = currentBillData.serviceName;
    document.getElementById("confBillId").textContent = cleanId;
    document.getElementById("confBillCustomer").textContent = currentBillData.customer;
    document.getElementById("confBillPeriod").textContent = currentBillData.period;
    document.getElementById("confBillTotal").textContent = formatRupiah(currentBillData.amount);

    confirmBillModal.hidden = false;
  });

  cancelBillConfirmBtn.addEventListener("click", () => {
    confirmBillModal.hidden = true;
  });

  executeBillPaymentBtn.addEventListener("click", () => {
    const state = loadSamudanaState();
    const cleanId = customerIdInput.value.replace(/\D/g, "");

    state.accounts.utama.balance -= currentBillData.amount;

    const nowLabel = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    state.transactions.unshift({
      id: "BILL-" + Date.now(),
      type: "Pembayaran Tagihan",
      title: `${currentBillData.serviceName} (${cleanId})`,
      account: state.accounts.utama.name,
      amount: -currentBillData.amount,
      note: `a.n. ${currentBillData.customer} • ${currentBillData.period}`,
      date: `Hari ini, ${nowLabel}`,
      status: "Berhasil",
    });

    state.notifications.unshift({
      id: "NOTIF-" + Date.now(),
      title: "Pembayaran Tagihan Berhasil",
      message: `${currentBillData.serviceName} sebesar ${formatRupiah(currentBillData.amount)} telah lunas.`,
      time: `Baru saja (${nowLabel})`,
      unread: true,
    });

    saveSamudanaState(state);
    syncBillBalance();
    syncHeaderBalanceUI();

    confirmBillModal.hidden = true;
    alert(`Pembayaran ${currentBillData.serviceName} sebesar ${formatRupiah(currentBillData.amount)} berhasil!`);
  });

  syncBillBalance();
  renderBillDetails();
}
// ================= 10. LOGIKA DINAMIS PEMBAYARAN QRIS =================
const qrisPaymentForm = document.getElementById("qrisPaymentForm");

if (qrisPaymentForm) {
  let qrisNominal = 45000;
  let merchantIndex = 0;

  const sampleMerchants = [
    { name: "Kopi Kenangan – Palembang Indah Mall", nmid: "ID1020304050607" },
    { name: "Pempek Beringin – Dempo Palembang", nmid: "ID1020309988112" },
    { name: "Gramedia World – Palembang", nmid: "ID1020307744551" },
  ];

  const qrisActiveBalance = document.getElementById("qrisActiveBalance");
  const qrisCameraTab = document.getElementById("qrisCameraTab");
  const qrisGalleryTab = document.getElementById("qrisGalleryTab");
  const qrisCameraBox = document.getElementById("qrisCameraBox");
  const qrisUploadBox = document.getElementById("qrisUploadBox");
  const qrisFileInput = document.getElementById("qrisFileInput");
  const qrisUploadedFileName = document.getElementById("qrisUploadedFileName");
  const qrViewportTrigger = document.getElementById("qrViewportTrigger");
  const qrisMerchantName = document.getElementById("qrisMerchantName");
  const qrisMerchantNmid = document.getElementById("qrisMerchantNmid");
  const qrisAmountInput = document.getElementById("qrisAmountInput");
  const clearQrisAmountBtn = document.getElementById("clearQrisAmountBtn");
  const qrisNoteInput = document.getElementById("qrisNoteInput");
  const qrisTotalText = document.getElementById("qrisTotalText");
  const qrisErrorBox = document.getElementById("qrisErrorBox");

  function syncQrisUI() {
    const state = loadSamudanaState();
    qrisActiveBalance.textContent = formatRupiah(state.accounts.utama.balance);
    qrisTotalText.textContent = formatRupiah(qrisNominal);
  }

  // Switch tab Kamera vs Galeri
  qrisCameraTab.addEventListener("click", () => {
    qrisCameraTab.classList.add("is-active");
    qrisGalleryTab.classList.remove("is-active");
    qrisCameraBox.hidden = false;
    qrisUploadBox.hidden = true;
  });

  qrisGalleryTab.addEventListener("click", () => {
    qrisGalleryTab.classList.add("is-active");
    qrisCameraTab.classList.remove("is-active");
    qrisCameraBox.hidden = true;
    qrisUploadBox.hidden = false;
  });

  // Klik bingkai QR untuk simulasi ganti merchant
  qrViewportTrigger.addEventListener("click", () => {
    merchantIndex = (merchantIndex + 1) % sampleMerchants.length;
    const m = sampleMerchants[merchantIndex];
    qrisMerchantName.textContent = m.name;
    qrisMerchantNmid.textContent = `NMID: ${m.nmid} • Merchant MPM`;
  });

  // Upload file QRIS dari galeri
  qrisFileInput.addEventListener("change", () => {
    const file = qrisFileInput.files[0];
    if (file) {
      qrisUploadedFileName.textContent = `File QR Terbaca: ${file.name}`;
      merchantIndex = (merchantIndex + 1) % sampleMerchants.length;
      const m = sampleMerchants[merchantIndex];
      qrisMerchantName.textContent = m.name;
      qrisMerchantNmid.textContent = `NMID: ${m.nmid} • Merchant MPM`;
    }
  });

  // Input nominal & pilihan cepat
  qrisAmountInput.addEventListener("input", () => {
    const digits = qrisAmountInput.value.replace(/\D/g, "");
    qrisNominal = Number(digits || 0);
    qrisAmountInput.value = qrisNominal > 0 ? qrisNominal.toLocaleString("id-ID") : "";
    document.querySelectorAll(".qris-chip").forEach((c) => {
      c.classList.toggle("is-selected", Number(c.dataset.nominal) === qrisNominal);
    });
    syncQrisUI();
  });

  clearQrisAmountBtn.addEventListener("click", () => {
    qrisNominal = 0;
    qrisAmountInput.value = "";
    document.querySelectorAll(".qris-chip").forEach((c) => c.classList.remove("is-selected"));
    syncQrisUI();
    qrisAmountInput.focus();
  });

  document.querySelectorAll(".qris-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      qrisNominal = Number(chip.dataset.nominal);
      qrisAmountInput.value = qrisNominal.toLocaleString("id-ID");
      document.querySelectorAll(".qris-chip").forEach((c) => c.classList.remove("is-selected"));
      chip.classList.add("is-selected");
      syncQrisUI();
    });
  });

  // Modal Konfirmasi QRIS
  const confirmQrisModal = document.getElementById("confirmQrisModal");
  const cancelQrisConfirmBtn = document.getElementById("cancelQrisConfirmBtn");
  const executeQrisBtn = document.getElementById("executeQrisBtn");

  qrisPaymentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const state = loadSamudanaState();

    if (qrisNominal < 1000) {
      qrisErrorBox.hidden = false;
      qrisErrorBox.textContent = "Minimal pembayaran QRIS adalah Rp 1.000.";
      return;
    }

    if (qrisNominal > 10000000) {
      qrisErrorBox.hidden = false;
      qrisErrorBox.textContent = "Maksimal limit per transaksi QRIS adalah Rp 10.000.000.";
      return;
    }

    if (qrisNominal > state.accounts.utama.balance) {
      qrisErrorBox.hidden = false;
      qrisErrorBox.textContent = "Saldo Tabungan Samudana Utama tidak mencukupi.";
      return;
    }

    qrisErrorBox.hidden = true;
    const m = sampleMerchants[merchantIndex];
    document.getElementById("confQrisMerchant").textContent = m.name;
    document.getElementById("confQrisNmid").textContent = m.nmid;
    document.getElementById("confQrisNote").textContent = qrisNoteInput.value.trim() || "-";
    document.getElementById("confQrisTotal").textContent = formatRupiah(qrisNominal);

    confirmQrisModal.hidden = false;
  });

  cancelQrisConfirmBtn.addEventListener("click", () => {
    confirmQrisModal.hidden = true;
  });

  executeQrisBtn.addEventListener("click", () => {
    const state = loadSamudanaState();
    const m = sampleMerchants[merchantIndex];

    state.accounts.utama.balance -= qrisNominal;

    const nowLabel = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    state.transactions.unshift({
      id: "QRIS-" + Date.now(),
      type: "Pembayaran QRIS",
      title: `QRIS ${m.name}`,
      account: state.accounts.utama.name,
      amount: -qrisNominal,
      note: qrisNoteInput.value.trim() || "Pembayaran QRIS Instan",
      date: `Hari ini, ${nowLabel}`,
      status: "Berhasil",
    });

    state.notifications.unshift({
      id: "NOTIF-" + Date.now(),
      title: "Pembayaran QRIS Berhasil",
      message: `Pembayaran ${formatRupiah(qrisNominal)} di ${m.name} berhasil diproses.`,
      time: `Baru saja (${nowLabel})`,
      unread: true,
    });

    saveSamudanaState(state);
    syncQrisUI();
    syncHeaderBalanceUI();

    confirmQrisModal.hidden = true;
    alert(`Pembayaran QRIS sebesar ${formatRupiah(qrisNominal)} ke ${m.name} berhasil!`);
  });

  syncQrisUI();
}

// ================= 11. LOGIKA DINAMIS TOP UP E-WALLET =================
const ewalletForm = document.getElementById("ewalletForm");

if (ewalletForm) {
  let selectedProvider = "DANA";
  let ewalletNominal = 100000;

  const ewalletActiveBalance = document.getElementById("ewalletActiveBalance");
  const ewalletPhoneLabel = document.getElementById("ewalletPhoneLabel");
  const ewalletPhoneInput = document.getElementById("ewalletPhoneInput");
  const ewalletOwnerName = document.getElementById("ewalletOwnerName");
  const ewalletAmountInput = document.getElementById("ewalletAmountInput");
  const ewalletTotalText = document.getElementById("ewalletTotalText");
  const ewalletErrorBox = document.getElementById("ewalletErrorBox");
  const openFavoriteContactBtn = document.getElementById("openFavoriteContactBtn");
  const favContactDrawer = document.getElementById("favContactDrawer");

  const phoneOwnerLookup = {
    "081234567890": "JENNY AL ZAIRO",
    "081377881122": "RIANDIKA RAHMAT",
    "085266113344": "SITI FATIMAH",
  };

  function syncEwalletUI() {
    const state = loadSamudanaState();
    ewalletActiveBalance.textContent = formatRupiah(state.accounts.utama.balance);
    ewalletTotalText.textContent = formatRupiah(ewalletNominal);
  }

  // Pilih provider e-wallet
  document.querySelectorAll(".ewallet-card").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".ewallet-card").forEach((c) => {
        c.classList.remove("is-active");
        c.setAttribute("aria-checked", "false");
        c.querySelector(".ewallet-status").textContent = "Tersedia";
      });

      card.classList.add("is-active");
      card.setAttribute("aria-checked", "true");
      card.querySelector(".ewallet-status").textContent = "Terhubung Instan";

      selectedProvider = card.dataset.provider;
      ewalletPhoneLabel.textContent = `Nomor Ponsel / ID Akun ${selectedProvider}`;
    });
  });

  // Kontak favorit toggle
  openFavoriteContactBtn.addEventListener("click", () => {
    favContactDrawer.hidden = !favContactDrawer.hidden;
  });

  document.querySelectorAll(".fav-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      ewalletPhoneInput.value = chip.dataset.phone;
      ewalletOwnerName.textContent = chip.dataset.owner;
      favContactDrawer.hidden = true;
    });
  });

  ewalletPhoneInput.addEventListener("input", () => {
    const cleanPhone = ewalletPhoneInput.value.replace(/\D/g, "");
    ewalletOwnerName.textContent = phoneOwnerLookup[cleanPhone] || "PENGGUNA TERVERIFIKASI";
  });

  // Nominal cepat & input bebas
  document.querySelectorAll(".ewallet-nominal-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      ewalletNominal = Number(chip.dataset.nominal);
      ewalletAmountInput.value = ewalletNominal.toLocaleString("id-ID");
      document.querySelectorAll(".ewallet-nominal-chip").forEach((c) => c.classList.remove("is-selected"));
      chip.classList.add("is-selected");
      syncEwalletUI();
    });
  });

  ewalletAmountInput.addEventListener("input", () => {
    const digits = ewalletAmountInput.value.replace(/\D/g, "");
    ewalletNominal = Number(digits || 0);
    ewalletAmountInput.value = ewalletNominal > 0 ? ewalletNominal.toLocaleString("id-ID") : "";
    document.querySelectorAll(".ewallet-nominal-chip").forEach((c) => {
      c.classList.toggle("is-selected", Number(c.dataset.nominal) === ewalletNominal);
    });
    syncEwalletUI();
  });

  // Modal Konfirmasi Top Up
  const confirmEwalletModal = document.getElementById("confirmEwalletModal");
  const cancelEwalletConfirmBtn = document.getElementById("cancelEwalletConfirmBtn");
  const executeEwalletBtn = document.getElementById("executeEwalletBtn");

  ewalletForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const state = loadSamudanaState();
    const cleanPhone = ewalletPhoneInput.value.replace(/\D/g, "");

    if (cleanPhone.length < 9) {
      ewalletErrorBox.hidden = false;
      ewalletErrorBox.textContent = "Nomor ponsel / ID e-wallet minimal 9 digit angka.";
      return;
    }

    if (ewalletNominal < 10000 || ewalletNominal > 10000000) {
      ewalletErrorBox.hidden = false;
      ewalletErrorBox.textContent = "Nominal top up harus antara Rp 10.000 hingga Rp 10.000.000.";
      return;
    }

    if (ewalletNominal > state.accounts.utama.balance) {
      ewalletErrorBox.hidden = false;
      ewalletErrorBox.textContent = "Saldo Tabungan Samudana Utama tidak mencukupi.";
      return;
    }

    ewalletErrorBox.hidden = true;
    document.getElementById("confEwalletProvider").textContent = selectedProvider;
    document.getElementById("confEwalletPhone").textContent = ewalletPhoneInput.value.trim();
    document.getElementById("confEwalletOwner").textContent = ewalletOwnerName.textContent;
    document.getElementById("confEwalletTotal").textContent = formatRupiah(ewalletNominal);

    confirmEwalletModal.hidden = false;
  });

  cancelEwalletConfirmBtn.addEventListener("click", () => {
    confirmEwalletModal.hidden = true;
  });

  executeEwalletBtn.addEventListener("click", () => {
    const state = loadSamudanaState();
    const owner = ewalletOwnerName.textContent;
    const phone = ewalletPhoneInput.value.trim();

    state.accounts.utama.balance -= ewalletNominal;

    const nowLabel = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    state.transactions.unshift({
      id: "EWALLET-" + Date.now(),
      type: "Top Up E-Wallet",
      title: `Top Up ${selectedProvider} (${phone})`,
      account: state.accounts.utama.name,
      amount: -ewalletNominal,
      note: `a.n. ${owner}`,
      date: `Hari ini, ${nowLabel}`,
      status: "Berhasil",
    });

    state.notifications.unshift({
      id: "NOTIF-" + Date.now(),
      title: `Top Up ${selectedProvider} Berhasil`,
      message: `Isi saldo ${selectedProvider} sebesar ${formatRupiah(ewalletNominal)} ke ${owner} (${phone}) berhasil.`,
      time: `Baru saja (${nowLabel})`,
      unread: true,
    });

    saveSamudanaState(state);
    syncEwalletUI();
    syncHeaderBalanceUI();

    confirmEwalletModal.hidden = true;
    alert(`Top Up ${selectedProvider} sebesar ${formatRupiah(ewalletNominal)} ke ${owner} berhasil!`);
  });

  syncEwalletUI();
}