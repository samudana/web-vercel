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
  umum: { defaultDeposit: 50000, openingFee: 20000 },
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
      balance: 125000000,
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
    skn: 1000000000,
    rtgs: 1000000000,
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
  // transferMode = kanal aktif: "internal" | "bifast" | "skn" | "rtgs"
  let transferMode = "bifast";
  let lastExternalMethod = "bifast"; // metode terakhir yg dipilih utk transfer antar bank
  let isInternalView = false; // true bila daftar bank sedang dalam mode sesama Samudana

  // Konfigurasi metode transfer antar bank
  const TRANSFER_METHODS = {
    bifast: {
      label: "BI-FAST",
      fee: 2500,
      minNominal: 10000,
      maxPerTrx: 250000000,
      pill: "BI-FAST Realtime",
      eta: "Dana diterima seketika, 24 jam setiap hari termasuk hari libur.",
      minMessage: "",
      maxMessage:
        "Nominal melebihi batas BI-FAST (Rp 250.000.000/transaksi). Pilih SKN atau RTGS.",
    },
    skn: {
      label: "SKN",
      fee: 5000,
      minNominal: 10000,
      maxPerTrx: 1000000000,
      pill: "SKN Terjadwal",
      eta: "Diproses pada siklus kliring SKN di hari kerja. Dana tiba maksimal 1 hari kerja.",
      minMessage: "",
      maxMessage:
        "Nominal melebihi batas SKN (Rp 1.000.000.000/transaksi). Pilih RTGS.",
    },
    rtgs: {
      label: "RTGS",
      fee: 30000,
      minNominal: 100000001, // minimal di atas Rp 100 Jt
      maxPerTrx: Infinity,
      pill: "RTGS Nominal Besar",
      eta: "Diproses real-time pada jam operasional RTGS di hari kerja. Dana tiba di hari yang sama.",
      minMessage:
        "Nominal RTGS harus di atas Rp 100.000.000. Pilih BI-FAST atau SKN untuk nominal lebih kecil.",
      maxMessage: "",
    },
  };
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

  const methodField = document.getElementById("methodField");
  const methodNote = document.getElementById("methodNote");
  const methodCards = Array.from(document.querySelectorAll(".method-card"));

  function getAdminFee() {
    const method = TRANSFER_METHODS[transferMode];
    return method ? method.fee : 0;
  }

  // Cek apakah nominal sesuai batas metode yang dipilih. Return pesan error / "".
  function getMethodProblem() {
    const method = TRANSFER_METHODS[transferMode];
    if (!method || selectedNominal <= 0) return "";
    if (selectedNominal < method.minNominal) return method.minMessage;
    if (selectedNominal > method.maxPerTrx) return method.maxMessage;
    return "";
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
    const method = TRANSFER_METHODS[transferMode]; // undefined bila internal
    const adminFee = getAdminFee();
    const limitLeft = state.dailyLimit[transferMode];
    const totalDebit = selectedNominal + adminFee;

    summaryAccountName.textContent = activeAcc.name;
    summaryAccountNum.textContent = activeAcc.number;
    summaryBalanceText.textContent = formatRupiah(activeAcc.balance);
    summaryChannelPill.textContent = method ? method.label : "SESAMA";
    summaryLimitText.textContent = formatRupiah(limitLeft);

    feeDescriptionText.textContent = method
      ? `Biaya Admin ${method.label}: ${formatRupiah(adminFee)}`
      : "Biaya Admin Sesama Samudana: Rp 0";

    totalDebitText.textContent = formatRupiah(totalDebit);
    limitHelperText.textContent = method
      ? `Maksimal limit transfer harian ${formatRupiah(limitLeft)}/hari via kanal ${method.label}.`
      : `Maksimal limit transfer harian ${formatRupiah(limitLeft)}/hari sesama Bank Samudana.`;

    // Catatan di bawah kartu metode: estimasi tiba, atau peringatan bila nominal tak sesuai
    if (methodNote && method) {
      const problem = getMethodProblem();
      methodNote.textContent = problem || method.eta;
      methodNote.classList.toggle("is-warn", Boolean(problem));
    }
  }

  function setTransferMode(mode) {
    transferMode = mode;
    const isInternal = mode === "internal";
    if (!isInternal) lastExternalMethod = mode;

    modeInternalBtn.classList.toggle("is-active", isInternal);
    modeInternalBtn.setAttribute("aria-selected", String(isInternal));
    modeBifastBtn.classList.toggle("is-active", !isInternal);
    modeBifastBtn.setAttribute("aria-selected", String(!isInternal));

    // Kartu "Pilih Metode" hanya tampil untuk transfer ke bank lain
    if (methodField) methodField.hidden = isInternal;
    methodCards.forEach((card) => {
      const active = card.dataset.method === mode;
      card.classList.toggle("is-selected", active);
      card.setAttribute("aria-checked", String(active));
    });

    // Daftar bank hanya dibangun ulang saat pindah antara internal <-> antar bank,
    // supaya pilihan bank tidak ter-reset ketika ganti metode BI-FAST/SKN/RTGS.
    if (isInternal !== isInternalView) {
      isInternalView = isInternal;
      if (isInternal) {
        targetBankSelect.innerHTML = `<option value="Samudana">Bank Samudana (Sesama Bank)</option>`;
      } else {
        targetBankSelect.innerHTML = `
          <option value="BCA">Bank Central Asia (BCA)</option>
          <option value="Mandiri">Bank Mandiri</option>
          <option value="BRI">Bank Rakyat Indonesia (BRI)</option>
          <option value="BNI">Bank Negara Indonesia (BNI)</option>
          <option value="BSI">Bank Syariah Indonesia (BSI)</option>
          <option value="CIMB">CIMB Niaga</option>
        `;
      }
    }

    channelBadgeText.textContent = isInternal
      ? "Gratis Instan"
      : TRANSFER_METHODS[mode].pill;

    verifiedRecipientBank.textContent = `(Terverifikasi ${targetBankSelect.value})`;
    updateTransferCalculations();
  }

  modeInternalBtn.addEventListener("click", () => setTransferMode("internal"));
  modeBifastBtn.addEventListener("click", () =>
    setTransferMode(lastExternalMethod),
  );
  methodCards.forEach((card) => {
    card.addEventListener("click", () => setTransferMode(card.dataset.method));
  });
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

    const methodProblem = getMethodProblem();
    if (methodProblem) {
      transferErrorBox.hidden = false;
      transferErrorBox.textContent = methodProblem;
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
    document.getElementById("confMethod").textContent = TRANSFER_METHODS[
      transferMode
    ]
      ? TRANSFER_METHODS[transferMode].label
      : "Sesama Bank Samudana";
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
    const execMethod = TRANSFER_METHODS[transferMode];
    const methodLabel = execMethod ? execMethod.label : "Sesama Samudana";
    state.transactions.unshift({
      id: "TRX-" + Date.now(),
      type: "Transfer Dana",
      serviceLabel: execMethod
        ? `Transfer Antar Bank (${methodLabel})`
        : "Transfer Sesama Bank Samudana",
      method: transferMode,
      channel: execMethod
        ? `${methodLabel} • Admin ${formatRupiah(adminFee)}`
        : "Internal Samudana Transfer • Gratis Rp 0",
      baseAmount: selectedNominal,
      adminFee: adminFee,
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
      message: `Kirim ${formatRupiah(selectedNominal)} via ${methodLabel} ke ${verifiedName} (${targetBankSelect.value} ${rawAcc}) berhasil diproses.`,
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
      billErrorBox.textContent =
        "Nomor Pelanggan / ID Tagihan minimal 4 digit angka.";
      return;
    }

    billErrorBox.hidden = true;
    const preset = billPresets[activeBillCategory];

    // Variasi nominal & nama otomatis jika ID diubah dari default
    if (cleanId !== preset.defaultId) {
      const sampleNames = [
        "RIANDIKA RAHMAT APRIAJI",
        "SILVI ANGGRAINI",
        "SITI FATIMAH",
        "JENI SAFITRI",
        "HAZIRAH PUTRI",
      ];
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
  const executeBillPaymentBtn = document.getElementById(
    "executeBillPaymentBtn",
  );

  billPaymentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const state = loadSamudanaState();
    const cleanId = customerIdInput.value.replace(/\D/g, "");

    if (cleanId.length < 4) {
      billErrorBox.hidden = false;
      billErrorBox.textContent =
        "Masukkan Nomor Pelanggan / ID Tagihan yang valid.";
      return;
    }

    if (currentBillData.amount > state.accounts.utama.balance) {
      billErrorBox.hidden = false;
      billErrorBox.textContent =
        "Saldo Tabungan Samudana Utama tidak mencukupi untuk pembayaran ini.";
      return;
    }

    billErrorBox.hidden = true;
    document.getElementById("confBillService").textContent =
      currentBillData.serviceName;
    document.getElementById("confBillId").textContent = cleanId;
    document.getElementById("confBillCustomer").textContent =
      currentBillData.customer;
    document.getElementById("confBillPeriod").textContent =
      currentBillData.period;
    document.getElementById("confBillTotal").textContent = formatRupiah(
      currentBillData.amount,
    );

    confirmBillModal.hidden = false;
  });

  cancelBillConfirmBtn.addEventListener("click", () => {
    confirmBillModal.hidden = true;
  });

  executeBillPaymentBtn.addEventListener("click", () => {
    const state = loadSamudanaState();
    const cleanId = customerIdInput.value.replace(/\D/g, "");

    state.accounts.utama.balance -= currentBillData.amount;

    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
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
    alert(
      `Pembayaran ${currentBillData.serviceName} sebesar ${formatRupiah(currentBillData.amount)} berhasil!`,
    );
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
    qrisAmountInput.value =
      qrisNominal > 0 ? qrisNominal.toLocaleString("id-ID") : "";
    document.querySelectorAll(".qris-chip").forEach((c) => {
      c.classList.toggle(
        "is-selected",
        Number(c.dataset.nominal) === qrisNominal,
      );
    });
    syncQrisUI();
  });

  clearQrisAmountBtn.addEventListener("click", () => {
    qrisNominal = 0;
    qrisAmountInput.value = "";
    document
      .querySelectorAll(".qris-chip")
      .forEach((c) => c.classList.remove("is-selected"));
    syncQrisUI();
    qrisAmountInput.focus();
  });

  document.querySelectorAll(".qris-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      qrisNominal = Number(chip.dataset.nominal);
      qrisAmountInput.value = qrisNominal.toLocaleString("id-ID");
      document
        .querySelectorAll(".qris-chip")
        .forEach((c) => c.classList.remove("is-selected"));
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
      qrisErrorBox.textContent =
        "Maksimal limit per transaksi QRIS adalah Rp 10.000.000.";
      return;
    }

    if (qrisNominal > state.accounts.utama.balance) {
      qrisErrorBox.hidden = false;
      qrisErrorBox.textContent =
        "Saldo Tabungan Samudana Utama tidak mencukupi.";
      return;
    }

    qrisErrorBox.hidden = true;
    const m = sampleMerchants[merchantIndex];
    document.getElementById("confQrisMerchant").textContent = m.name;
    document.getElementById("confQrisNmid").textContent = m.nmid;
    document.getElementById("confQrisNote").textContent =
      qrisNoteInput.value.trim() || "-";
    document.getElementById("confQrisTotal").textContent =
      formatRupiah(qrisNominal);

    confirmQrisModal.hidden = false;
  });

  cancelQrisConfirmBtn.addEventListener("click", () => {
    confirmQrisModal.hidden = true;
  });

  executeQrisBtn.addEventListener("click", () => {
    const state = loadSamudanaState();
    const m = sampleMerchants[merchantIndex];

    state.accounts.utama.balance -= qrisNominal;

    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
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
    alert(
      `Pembayaran QRIS sebesar ${formatRupiah(qrisNominal)} ke ${m.name} berhasil!`,
    );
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
  const openFavoriteContactBtn = document.getElementById(
    "openFavoriteContactBtn",
  );
  const favContactDrawer = document.getElementById("favContactDrawer");

  const phoneOwnerLookup = {
    "081234567890": "JENNY AL ZAIRO",
    "081377881122": "RIANDIKA RAHMAT",
    "085266113344": "SITI FATIMAH",
  };

  function syncEwalletUI() {
    const state = loadSamudanaState();
    ewalletActiveBalance.textContent = formatRupiah(
      state.accounts.utama.balance,
    );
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
    ewalletOwnerName.textContent =
      phoneOwnerLookup[cleanPhone] || "PENGGUNA TERVERIFIKASI";
  });

  // Nominal cepat & input bebas
  document.querySelectorAll(".ewallet-nominal-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      ewalletNominal = Number(chip.dataset.nominal);
      ewalletAmountInput.value = ewalletNominal.toLocaleString("id-ID");
      document
        .querySelectorAll(".ewallet-nominal-chip")
        .forEach((c) => c.classList.remove("is-selected"));
      chip.classList.add("is-selected");
      syncEwalletUI();
    });
  });

  ewalletAmountInput.addEventListener("input", () => {
    const digits = ewalletAmountInput.value.replace(/\D/g, "");
    ewalletNominal = Number(digits || 0);
    ewalletAmountInput.value =
      ewalletNominal > 0 ? ewalletNominal.toLocaleString("id-ID") : "";
    document.querySelectorAll(".ewallet-nominal-chip").forEach((c) => {
      c.classList.toggle(
        "is-selected",
        Number(c.dataset.nominal) === ewalletNominal,
      );
    });
    syncEwalletUI();
  });

  // Modal Konfirmasi Top Up
  const confirmEwalletModal = document.getElementById("confirmEwalletModal");
  const cancelEwalletConfirmBtn = document.getElementById(
    "cancelEwalletConfirmBtn",
  );
  const executeEwalletBtn = document.getElementById("executeEwalletBtn");

  ewalletForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const state = loadSamudanaState();
    const cleanPhone = ewalletPhoneInput.value.replace(/\D/g, "");

    if (cleanPhone.length < 9) {
      ewalletErrorBox.hidden = false;
      ewalletErrorBox.textContent =
        "Nomor ponsel / ID e-wallet minimal 9 digit angka.";
      return;
    }

    if (ewalletNominal < 10000 || ewalletNominal > 10000000) {
      ewalletErrorBox.hidden = false;
      ewalletErrorBox.textContent =
        "Nominal top up harus antara Rp 10.000 hingga Rp 10.000.000.";
      return;
    }

    if (ewalletNominal > state.accounts.utama.balance) {
      ewalletErrorBox.hidden = false;
      ewalletErrorBox.textContent =
        "Saldo Tabungan Samudana Utama tidak mencukupi.";
      return;
    }

    ewalletErrorBox.hidden = true;
    document.getElementById("confEwalletProvider").textContent =
      selectedProvider;
    document.getElementById("confEwalletPhone").textContent =
      ewalletPhoneInput.value.trim();
    document.getElementById("confEwalletOwner").textContent =
      ewalletOwnerName.textContent;
    document.getElementById("confEwalletTotal").textContent =
      formatRupiah(ewalletNominal);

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

    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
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
    alert(
      `Top Up ${selectedProvider} sebesar ${formatRupiah(ewalletNominal)} ke ${owner} berhasil!`,
    );
  });

  syncEwalletUI();
}

// ================= 12. RIWAYAT TRANSAKSI, BUKTI RESI & NOTIFIKASI TERINTEGRASI =================
const seedTransactions = [
  {
    id: "TRX-20261128-09204481",
    type: "Transfer",
    serviceLabel: "Transfer Antar Bank (BI-FAST)",
    title: "Transfer BI-FAST ke BCA – Vepi Nur Dea",
    subtitle: "No. Ref: TRX-20261128-0920",
    targetName: "VEPI WARDA",
    targetSub: "1234567890",
    account: "Tabungan Samudana Utama",
    baseAmount: 500000,
    adminFee: 2500,
    amount: -502500,
    note: "Pembayaran kebutuhan kuliah",
    date: "28 Nov 2026",
    time: "09:20 WIB",
    channel: "BI-FAST Real-time • Terverifikasi BI & LPS",
    status: "Berhasil",
  },
  {
    id: "QRIS-20261127-18451120",
    type: "QRIS",
    serviceLabel: "Pembayaran QRIS Instan",
    title: "Pembayaran QRIS – Kopi Kenangan PIM",
    subtitle: "NMID: ID1020304050607",
    targetName: "Kopi Kenangan – Palembang Indah Mall",
    targetSub: "NMID: ID1020304050607",
    account: "Tabungan Samudana Utama",
    baseAmount: 45000,
    adminFee: 0,
    amount: -45000,
    note: "Kopi Kenangan Mantan x2 Regular",
    date: "27 Nov 2026",
    time: "18:45 WIB",
    channel: "GPN QRIS Real-time • Terverifikasi BI & LPS",
    status: "Berhasil",
  },
  {
    id: "EWALLET-20261126-14103390",
    type: "Top Up",
    serviceLabel: "Top Up E-Wallet DANA",
    title: "Top Up DANA – 081234567890",
    subtitle: "ID Pelanggan: 0812-3456-7890",
    targetName: "JENNY AL ZAIRO (DANA)",
    targetSub: "0812-3456-7890",
    account: "Tabungan Samudana Utama",
    baseAmount: 100000,
    adminFee: 0,
    amount: -100000,
    note: "Top Up Saldo DANA",
    date: "26 Nov 2026",
    time: "14:10 WIB",
    channel: "Samudana Instant Top Up • Bebas Biaya Admin",
    status: "Berhasil",
  },
  {
    id: "BILL-20261125-10058821",
    type: "Pembayaran",
    serviceLabel: "Tagihan Listrik PLN Pascabayar",
    title: "Tagihan Listrik PLN – 541209876543",
    subtitle: "PLN Pascabayar a.n. BUDI SANTOSO",
    targetName: "BUDI SANTOSO (PLN Pascabayar)",
    targetSub: "ID Pelanggan: 541209876543",
    account: "Tabungan Samudana Utama",
    baseAmount: 245000,
    adminFee: 0,
    amount: -245000,
    note: "Tagihan Periode November 2026",
    date: "25 Nov 2026",
    time: "10:05 WIB",
    channel: "Samudana Bill Payment • Terverifikasi PLN",
    status: "Berhasil",
  },
  {
    id: "TRX-20261124-16307714",
    type: "Transfer",
    serviceLabel: "Transfer Sesama Bank Samudana",
    title: "Transfer Sesama Samudana – Catur Bagus",
    subtitle: "Rek. 8801-4452-9912",
    targetName: "CATUR BAGUS",
    targetSub: "8801-4452-9912",
    account: "Tabungan Samudana Utama",
    baseAmount: 150000,
    adminFee: 0,
    amount: -150000,
    note: "Patungan acara kampus",
    date: "24 Nov 2026",
    time: "16:30 WIB",
    channel: "Internal Samudana Transfer • Gratis Rp 0",
    status: "Berhasil",
  },
];

const seedNotifications = [
  {
    id: "NOTIF-SEED-1",
    trxId: "TRX-20261128-09204481",
    category: "transaction",
    title: "Transaksi Berhasil",
    message:
      "Transfer Antar Bank BI-FAST sebesar Rp 500.000 ke rekening BCA a.n. Vepi Warda telah berhasil diproses.",
    refText: "Ref: FAST-928174092",
    linkLabel: "Lihat Bukti Transfer",
    time: "Baru saja",
    unread: true,
  },
  {
    id: "NOTIF-SEED-2",
    category: "credit",
    title: "Pengajuan Kredit Diproses",
    message:
      "Pengajuan Kredit Multiguna Samudana (No. Reg: KRD-202611) sedang dalam tahap verifikasi dokumen (estimasi 1×24 jam).",
    linkLabel: "Pantau Progres Pengajuan",
    time: "2 jam lalu",
    unread: true,
  },
  {
    id: "NOTIF-SEED-3",
    category: "deposit",
    title: "Pengingat Jatuh Tempo Deposito",
    message:
      "Simpanan Deposito Samudana Rp 5.000.000 akan jatuh tempo pada 1 Desember 2026 (Instruksi Automatic Roll Over / ARO aktif).",
    linkLabel: "Ubah Pengaturan Deposito",
    time: "1 hari lalu",
    unread: true,
  },
  {
    id: "NOTIF-SEED-4",
    category: "security",
    important: true,
    title: "Peringatan Keamanan",
    message:
      "Terdeteksi login baru pada akun Anda dari perangkat Windows Browser di Palembang. Bukan Anda? Segera ubah PIN atau hubungi Samudana Care.",
    refText: "IP: 180.252.xxx.xxx",
    linkLabel: "Bukan Saya — Amankan Akun",
    time: "2 hari lalu",
    unread: false,
  },
];

function getNormalizedTransactions() {
  const state = loadSamudanaState();
  const userTrx = (state.transactions || []).map((t) => {
    let normType = "Transfer";
    if (String(t.type).toLowerCase().includes("qris")) normType = "QRIS";
    else if (
      String(t.type).toLowerCase().includes("top up") ||
      String(t.type).toLowerCase().includes("ewallet")
    )
      normType = "Top Up";
    else if (
      String(t.type).toLowerCase().includes("tagihan") ||
      String(t.type).toLowerCase().includes("pembayaran")
    )
      normType = "Pembayaran";

    const absNominal = Math.abs(Number(t.amount || 0));
    const dateParts = String(t.date || "Hari ini, 12:00").split(",");

    return {
      id: t.id,
      type: normType,
      serviceLabel: t.serviceLabel || t.type || normType,
      title: t.title,
      subtitle: `No. Ref: ${t.id}`,
      targetName: t.title,
      targetSub: t.note || "-",
      account: t.account || "Tabungan Samudana Utama",
      baseAmount: Number(t.baseAmount) || absNominal,
      adminFee: Number(t.adminFee) || 0,
      amount: -absNominal,
      note: t.note || "-",
      date: dateParts[0] || "Hari ini",
      time: (dateParts[1] || "Baru saja").trim(),
      channel: t.channel || "Samudana Digital Banking • Terverifikasi BI & LPS",
      status: t.status || "Berhasil",
    };
  });

  return [...userTrx, ...seedTransactions];
}

function getAllMergedNotifications() {
  const state = loadSamudanaState();
  const userNotifs = (state.notifications || [])
    .filter((n) => n.id !== "init-1")
    .map((n) => ({
      id: n.id,
      trxId: n.trxId || null,
      category: "transaction",
      title: n.title,
      message: n.message,
      refText: `Ref: ${n.id}`,
      linkLabel: "Lihat Bukti Transaksi",
      time: n.time || "Baru saja",
      unread: Boolean(n.unread),
    }));

  return [...userNotifs, ...seedNotifications];
}

function syncNotifIndicatorDot() {
  const allNotifs = getAllMergedNotifications();
  const unreadCount = allNotifs.filter((n) => n.unread).length;
  document.querySelectorAll("#headerNotifDot, .notif-dot").forEach((dot) => {
    dot.style.display = unreadCount > 0 ? "block" : "none";
  });
}

syncNotifIndicatorDot();

// Fungsi Buka Modal Bukti Transaksi (Resi Elektronik)
function openTransactionReceiptModal(trx) {
  const backdrop = document.getElementById("receiptModalBackdrop");
  if (!backdrop || !trx) return;

  const absTotal = Math.abs(Number(trx.amount || 0));
  document.getElementById("rcpDateTime").textContent =
    `${trx.date}, ${trx.time}`;
  document.getElementById("rcpTotalHero").textContent =
    `- ${formatRupiah(absTotal)}`;
  document.getElementById("rcpChannelBadge").textContent = `● ${trx.channel}`;
  document.getElementById("rcpRefNumber").textContent = trx.id;
  document.getElementById("rcpType").textContent = trx.serviceLabel || trx.type;
  document.getElementById("rcpSourceAcc").textContent = trx.account;
  document.getElementById("rcpTargetTitle").textContent =
    trx.targetName || trx.title;
  document.getElementById("rcpTargetSub").textContent =
    trx.targetSub || trx.subtitle;
  document.getElementById("rcpBaseAmount").textContent = formatRupiah(
    trx.baseAmount || absTotal,
  );
  document.getElementById("rcpAdminFee").textContent = formatRupiah(
    trx.adminFee || 0,
  );
  document.getElementById("rcpFinalDebit").textContent = formatRupiah(absTotal);
  document.getElementById("rcpNote").textContent = `"${trx.note || "-"}"`;

  backdrop.hidden = false;
}

const closeReceiptModalBtn = document.getElementById("closeReceiptModalBtn");
const receiptModalBackdrop = document.getElementById("receiptModalBackdrop");

if (closeReceiptModalBtn && receiptModalBackdrop) {
  closeReceiptModalBtn.addEventListener("click", () => {
    receiptModalBackdrop.hidden = true;
  });

  receiptModalBackdrop.addEventListener("click", (event) => {
    if (event.target === receiptModalBackdrop) {
      receiptModalBackdrop.hidden = true;
    }
  });

  const copyRefBtn = document.getElementById("copyRefBtn");
  if (copyRefBtn) {
    copyRefBtn.addEventListener("click", () => {
      const refCode = document.getElementById("rcpRefNumber").textContent;
      navigator.clipboard?.writeText(refCode);
      copyRefBtn.textContent = "✓ Tersalin";
      setTimeout(() => (copyRefBtn.textContent = "📋 Salin"), 1500);
    });
  }

  const shareReceiptBtn = document.getElementById("shareReceiptBtn");
  if (shareReceiptBtn) {
    shareReceiptBtn.addEventListener("click", () => {
      const refCode = document.getElementById("rcpRefNumber").textContent;
      const total = document.getElementById("rcpFinalDebit").textContent;
      alert(
        `Ringkasan Bukti Transaksi (${refCode} — ${total}) siap dibagikan!`,
      );
    });
  }

  const downloadReceiptPdfBtn = document.getElementById(
    "downloadReceiptPdfBtn",
  );
  if (downloadReceiptPdfBtn) {
    downloadReceiptPdfBtn.addEventListener("click", () => {
      window.print();
    });
  }
}

// Render Tabel Halaman Riwayat Transaksi
const historyTableBody = document.getElementById("historyTableBody");

if (historyTableBody) {
  let activeHistoryFilter = "all";
  let currentHistoryPage = 1;
  const rowsPerPage = 5;

  const historyActiveBalance = document.getElementById("historyActiveBalance");
  const historyCountInfo = document.getElementById("historyCountInfo");
  const historyPageNumbers = document.getElementById("historyPageNumbers");
  const prevHistoryPageBtn = document.getElementById("prevHistoryPageBtn");
  const nextHistoryPageBtn = document.getElementById("nextHistoryPageBtn");

  function renderHistoryTable() {
    const state = loadSamudanaState();
    historyActiveBalance.textContent = formatRupiah(
      state.accounts.utama.balance,
    );

    const allTrx = getNormalizedTransactions();
    const filtered =
      activeHistoryFilter === "all"
        ? allTrx
        : allTrx.filter(
            (item) =>
              item.type.toLowerCase() === activeHistoryFilter.toLowerCase(),
          );

    const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
    if (currentHistoryPage > totalPages) currentHistoryPage = totalPages;

    const startIdx = (currentHistoryPage - 1) * rowsPerPage;
    const pageItems = filtered.slice(startIdx, startIdx + rowsPerPage);

    historyTableBody.innerHTML = pageItems
      .map((trx) => {
        const pillClass =
          trx.type === "QRIS"
            ? "is-qris"
            : trx.type === "Top Up"
              ? "is-topup"
              : "";
        return `
          <tr>
            <td>
              <span class="trx-date-main">${trx.date}</span>
              <span class="trx-date-sub">${trx.time}</span>
            </td>
            <td>
              <span class="trx-type-pill ${pillClass}">${trx.type}</span>
            </td>
            <td>
              <span class="trx-desc-title">${trx.title}</span>
              <span class="trx-desc-sub">${trx.subtitle}</span>
            </td>
            <td class="td-right">
              <span class="trx-nominal-val">- ${formatRupiah(Math.abs(trx.amount))}</span>
            </td>
            <td>
              <span class="trx-status-pill">● ${trx.status}</span>
            </td>
            <td class="td-right">
              <button type="button" class="btn-detail-bukti" data-trx-id="${trx.id}">
                🧾 Detail &amp; Bukti
              </button>
            </td>
          </tr>
        `;
      })
      .join("");

    const endShow = Math.min(startIdx + pageItems.length, filtered.length);
    historyCountInfo.textContent = `Menampilkan ${filtered.length ? startIdx + 1 : 0} - ${endShow} dari ${filtered.length} transaksi`;

    // Pagination buttons
    historyPageNumbers.innerHTML = "";
    for (let p = 1; p <= totalPages; p++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "page-num-btn" + (p === currentHistoryPage ? " is-active" : "");
      btn.textContent = String(p);
      btn.addEventListener("click", () => {
        currentHistoryPage = p;
        renderHistoryTable();
      });
      historyPageNumbers.appendChild(btn);
    }

    prevHistoryPageBtn.disabled = currentHistoryPage <= 1;
    nextHistoryPageBtn.disabled = currentHistoryPage >= totalPages;

    // Bind tombol Detail & Bukti
    historyTableBody.querySelectorAll(".btn-detail-bukti").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = allTrx.find((item) => item.id === btn.dataset.trxId);
        openTransactionReceiptModal(found);
      });
    });
  }

  document.querySelectorAll(".h-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".h-filter-btn")
        .forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      activeHistoryFilter = btn.dataset.filter;
      currentHistoryPage = 1;
      renderHistoryTable();
    });
  });

  prevHistoryPageBtn.addEventListener("click", () => {
    if (currentHistoryPage > 1) {
      currentHistoryPage--;
      renderHistoryTable();
    }
  });

  nextHistoryPageBtn.addEventListener("click", () => {
    currentHistoryPage++;
    renderHistoryTable();
  });

  // Unduh Laporan Mutasi CSV
  const exportMutasiCsvBtn = document.getElementById("exportMutasiCsvBtn");
  if (exportMutasiCsvBtn) {
    exportMutasiCsvBtn.addEventListener("click", () => {
      const rows = getNormalizedTransactions();
      const csvHeader =
        "No Referensi,Tanggal,Waktu,Jenis Layanan,Keterangan,Nominal,Status\n";
      const csvBody = rows
        .map(
          (r) =>
            `"${r.id}","${r.date}","${r.time}","${r.type}","${r.title}",${r.amount},"${r.status}"`,
        )
        .join("\n");
      const blob = new Blob([csvHeader + csvBody], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Mutasi-Rekening-Bank-Samudana.csv";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  const downloadEstatementBtn = document.getElementById(
    "downloadEstatementBtn",
  );
  if (downloadEstatementBtn) {
    downloadEstatementBtn.addEventListener("click", () => window.print());
  }

  renderHistoryTable();
}

// ================= 13. PUSAT NOTIFIKASI, FAQ & ASISTEN VIRTUAL SAVI =================
const notifFeedList = document.getElementById("notifFeedList");

if (notifFeedList) {
  const notifUnreadBadge = document.getElementById("notifUnreadBadge");
  const markAllNotifReadBtn = document.getElementById("markAllNotifReadBtn");

  function renderNotificationsFeed() {
    const allNotifs = getAllMergedNotifications();
    const allTrx = getNormalizedTransactions();
    const unreadCount = allNotifs.filter((n) => n.unread).length;

    notifUnreadBadge.textContent = `${unreadCount} Baru`;
    syncNotifIndicatorDot();

    notifFeedList.innerHTML = allNotifs
      .map((item) => {
        const isSec = item.category === "security";
        const iconSymbol = isSec
          ? "🛡"
          : item.category === "credit"
            ? "⏳"
            : item.category === "deposit"
              ? "📅"
              : "✓";
        return `
          <article class="notif-feed-item ${isSec ? "is-security" : ""} ${item.unread ? "" : "is-read"}">
            <div class="notif-item-left">
              <div class="notif-item-icon">${iconSymbol}</div>
              <div>
                <div class="notif-item-title-row">
                  <strong>${item.title}</strong>
                  ${item.important ? '<span class="badge-penting">Penting</span>' : ""}
                </div>
                <p>${item.message}</p>
                <div class="notif-item-actions">
                  <button type="button" class="notif-action-link" data-notif-id="${item.id}" data-trx-id="${item.trxId || ""}">
                    ${item.linkLabel || "Lihat Detail"}
                  </button>
                  ${item.refText ? `<span>• ${item.refText}</span>` : ""}
                </div>
              </div>
            </div>
            <div class="notif-item-right">
              <span>${item.time}</span>
              ${item.unread ? '<span class="unread-blue-dot"></span>' : ""}
            </div>
          </article>
        `;
      })
      .join("");

    notifFeedList.querySelectorAll(".notif-action-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetTrx =
          allTrx.find((t) => t.id === btn.dataset.trxId) || allTrx[0];
        if (btn.textContent.includes("Bukti") && targetTrx) {
          openTransactionReceiptModal(targetTrx);
        } else {
          alert(
            "Permintaan Anda sedang diproses oleh sistem keamanan Bank Samudana.",
          );
        }
      });
    });
  }

  markAllNotifReadBtn.addEventListener("click", () => {
    const state = loadSamudanaState();
    state.notifications = (state.notifications || []).map((n) => ({
      ...n,
      unread: false,
    }));
    seedNotifications.forEach((n) => (n.unread = false));
    saveSamudanaState(state);
    renderNotificationsFeed();
  });

  renderNotificationsFeed();
}

// Chatbot Asisten Virtual Savi + Sinkronisasi Klik FAQ
const saviChatForm = document.getElementById("saviChatForm");
const saviMessagesBody = document.getElementById("saviMessagesBody");

if (saviChatForm && saviMessagesBody) {
  const saviChatInput = document.getElementById("saviChatInput");

  function getCurrentWibTime() {
    return (
      new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }) + " WIB"
    );
  }

  function appendSaviBubble(text, sender = "bot") {
    const group = document.createElement("div");
    group.className = `savi-msg-group ${sender === "user" ? "is-user" : "is-bot"}`;

    if (sender === "bot") {
      group.innerHTML = `
        <div class="savi-mini-bot">🤖</div>
        <div>
          <div class="savi-bubble">${text}</div>
          <span class="savi-msg-time">${getCurrentWibTime()}</span>
        </div>
      `;
    } else {
      group.innerHTML = `
        <div>
          <div class="savi-bubble">${text}</div>
          <span class="savi-msg-time">${getCurrentWibTime()} ✓✓</span>
        </div>
      `;
    }

    saviMessagesBody.appendChild(group);
    saviMessagesBody.scrollTop = saviMessagesBody.scrollHeight;
  }

  function generateSaviReply(questionText) {
    const q = questionText.toLowerCase();
    const state = loadSamudanaState();

    if (q.includes("saldo")) {
      return `Saldo aktif <strong>Tabungan Samudana Utama</strong> Anda saat ini adalah <strong>${formatRupiah(state.accounts.utama.balance)}</strong>.`;
    }
    if (q.includes("limit") || q.includes("transfer")) {
      return `Limit transfer harian via <strong>BI-FAST</strong> adalah <strong>Rp 50.000.000/hari</strong> (biaya Rp 2.500), sedangkan <strong>Sesama Bank Samudana</strong> gratis <strong>Rp 0</strong> hingga Rp 100.000.000/hari. Untuk nominal besar tersedia <strong>SKN</strong> (admin Rp 5.000, hingga Rp 1 Miliar) dan <strong>RTGS</strong> (admin Rp 30.000, nominal di atas Rp 100 Juta).`;
    }
    if (q.includes("tagihan") || q.includes("wallet") || q.includes("biaya")) {
      return `Pembayaran Tagihan (PLN, PDAM, BPJS, WiFi) dan Top Up E-Wallet (DANA, GoPay, OVO, ShopeePay) di Bank Samudana <strong>bebas biaya admin (Rp 0)</strong> 24/7.`;
    }
    if (
      q.includes("bukti") ||
      q.includes("resi") ||
      q.includes("unduh") ||
      q.includes("qris")
    ) {
      return `Silakan buka menu <strong>Riwayat Transaksi</strong>, pilih transaksi Anda, lalu klik tombol <strong>Detail &amp; Bukti</strong> untuk melihat dan mengunduh resi PDF resmi.`;
    }
    if (q.includes("kredit") || q.includes("pinjaman")) {
      return `Pengajuan <strong>Kredit Multiguna Samudana (No. Reg: KRD-202611)</strong> Anda saat ini berstatus <strong>Verifikasi Dokumen</strong> dengan estimasi selesai 1×24 jam.`;
    }
    if (q.includes("cs") || q.includes("hubungi") || q.includes("kontak")) {
      return `Anda dapat menghubungi <strong>Halo Samudana 1500-888</strong> (24 jam), WhatsApp resmi <strong>0811-1500-888</strong>, atau email ke <strong>support@banksamudana.id</strong>.`;
    }

    return `Terima kasih atas pertanyaannya! Untuk informasi lebih lanjut mengenai layanan <strong>Bank Samudana</strong>, Anda bisa memilih topik di panel FAQ sebelah kiri atau menghubungi <strong>1500-888</strong>.`;
  }

  function handleAskSavi(questionText, customReply = null) {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    appendSaviBubble(trimmed, "user");
    setTimeout(() => {
      const reply = customReply || generateSaviReply(trimmed);
      appendSaviBubble(reply, "bot");
    }, 450);
  }

  saviChatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const val = saviChatInput.value;
    saviChatInput.value = "";
    handleAskSavi(val);
  });

  // Tombol cepat di atas input chat Savi
  document.querySelectorAll(".savi-chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      handleAskSavi(btn.dataset.prompt);
    });
  });

  // Klik item FAQ di sebelah kiri -> buka accordion + kirim ke Savi
  document.querySelectorAll(".faq-question-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const wasOpen = item.classList.contains("is-open");

      document
        .querySelectorAll(".faq-item")
        .forEach((el) => el.classList.remove("is-open"));
      if (!wasOpen) {
        item.classList.add("is-open");
      }

      handleAskSavi(btn.dataset.faqQuestion, btn.dataset.faqAnswer);
    });
  });
}
// ================= 14. INTERAKSI HALAMAN TENTANG KAMI =================
const docDownloadBtns = document.querySelectorAll(".btn-doc-download");
const downloadArchiveBtn = document.getElementById("downloadArchiveBtn");

function triggerSummaryFileDownload(filename, title) {
  const content = [
    "PT BANK SAMUDANA INDONESIA TBK",
    "Dokumen Publikasi Resmi & Keterbukaan Informasi",
    "====================================================",
    `Judul Dokumen : ${title}`,
    "Status        : Terverifikasi & Diawasi oleh OJK dan LPS",
    "Tahun Publikasi: 2025 / 2026",
    "====================================================",
    "Dokumen ini merupakan ringkasan resmi publikasi kinerja dan tata kelola perusahaan PT Bank Samudana Indonesia Tbk.",
  ].join("\n");

  const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

if (docDownloadBtns.length > 0) {
  docDownloadBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const docTitle = btn.dataset.docTitle || "Dokumen-Bank-Samudana";
      const safeName = docTitle.replace(/[^a-zA-Z0-9]+/g, "-") + ".txt";
      triggerSummaryFileDownload(safeName, docTitle);
    });
  });
}

if (downloadArchiveBtn) {
  downloadArchiveBtn.addEventListener("click", () => {
    triggerSummaryFileDownload(
      "Arsip-Laporan-Perusahaan-Bank-Samudana.txt",
      "Paket Arsip Laporan Tahunan, GCG Q4 & Piagam Komite Audit Bank Samudana",
    );
  });
}
// ================= 16. KATALOG & MODAL DETAIL PRODUK KREDIT =================
const kreditProductsGrid = document.getElementById("kreditProductsGrid");

if (kreditProductsGrid) {
  const SAMUDANA_KREDIT_GFORM_URL = "https://forms.gle/5YjVdp5NbWmsR4Re7";

  const kreditModalCatalog = {
    kta: {
      kicker: "⚡ KREDIT PERORANGAN • TANPA JAMINAN",
      kickerBlue: false,
      title: "Kredit Tanpa Agunan (KTA) Samudana",
      subtitle:
        "Fasilitas kredit perorangan tanpa jaminan untuk memenuhi kebutuhan pribadi dan keluarga, dibayar dengan angsuran bulanan selama jangka waktu tertentu.",
      ctaText: "Ajukan KTA Samudana Sekarang →",
      highlights: [
        {
          icon: "💵",
          label: "Plafon Cair",
          value: "Rp 5 Jt – Rp 100 Jt",
          isBlue: false,
        },
        {
          icon: "🕒",
          label: "Jangka Waktu",
          value: "Tenor 6 – 36 Bulan",
          isBlue: false,
        },
        {
          icon: "%",
          label: "Suku Bunga",
          value: "Bunga 0,85%/bln Flat",
          isBlue: true,
        },
      ],
      boxes: [
        {
          icon: "🎯",
          title: "Sasaran & Tujuan Kredit",
          items: [
            {
              label: "Sasaran Nasabah",
              text: "Masyarakat berpenghasilan tetap (karyawan swasta/BUMN/ASN) dan pensiunan terverifikasi.",
            },
            {
              label: "Tujuan Kredit",
              text: "Renovasi rumah, biaya kesehatan darurat, dana pendidikan, serta kebutuhan konsumtif legal keluarga.",
            },
            {
              label: "Ketentuan Rasio",
              text: "Total beban angsuran maksimal 40% dari take-home pay bulanan.",
            },
          ],
        },
        {
          icon: "📈",
          title: "Plafon, Tenor & Bunga",
          items: [
            {
              label: "Plafon Kredit",
              text: "Rp 5.000.000 hingga Rp 100.000.000 dengan pencairan langsung ke rekening.",
            },
            {
              label: "Jangka Waktu (Tenor)",
              text: "6, 12, 24, sampai dengan 36 bulan fleksibel.",
            },
            {
              label: "Suku Bunga",
              text: "Ringan 0,85% per bulan dengan metode perhitungan flat angsuran tetap.",
            },
            {
              label: "Sistem Pembayaran",
              text: "Otomatis autodebet bulanan terjadwal dari rekening TAMA Samudana.",
            },
          ],
        },
        {
          icon: "🧾",
          title: "Rincian Biaya & Denda",
          items: [
            {
              label: "Biaya Provisi",
              text: "1,00% dari total plafon disetujui (minimal Rp 100.000 sekali bayar saat pencairan).",
            },
            {
              label: "Biaya Administrasi",
              text: "Rp 0 (Bebas Biaya Administrasi).",
            },
            {
              label: "Denda Keterlambatan",
              text: "0,25% per hari kalender dihitung dari nominal pokok angsuran tertunggak.",
            },
            {
              label: "Agunan / Kolateral",
              text: "Tidak diperlukan aset fisik penjamin (Murni Tanpa Agunan).",
            },
          ],
        },
        {
          icon: "📋",
          title: "Persyaratan Pengajuan",
          items: [
            {
              label: "",
              text: "WNI bertempat tinggal di Indonesia, usia minimum 21 tahun dan maksimal 65 tahun saat fasilitas kredit berakhir lunas.",
            },
            {
              label: "",
              text: "e-KTP fisik & NPWP valid (khusus permohonan s.d. Rp 50 Juta tanpa NPWP dapat melampirkan surat pernyataan resmi).",
            },
            {
              label: "",
              text: "Penghasilan tetap min. Rp 3.000.000/bulan dibuktikan e-Slip gaji 3 bulan terakhir atau SK pensiun sah.",
            },
            {
              label: "",
              text: "Memiliki rekening aktif Tabungan TAMA Samudana untuk jalur autodebet tagihan bulanan.",
            },
          ],
        },
      ],
    },

    kur: {
      kicker: "🏪 PEMBIAYAAN UMKM • BUNGA RENDAH 6% P.A.",
      kickerBlue: true,
      title: "Kredit Usaha Rakyat (KUR) Samudana",
      subtitle:
        "Fasilitas kredit modal kerja atau investasi untuk pelaku usaha mikro dan kecil yang belum memiliki agunan cukup, dengan bunga rendah dan angsuran bulanan yang terjangkau.",
      ctaText: "Ajukan KUR Samudana Sekarang →",
      highlights: [
        {
          icon: "💵",
          label: "Plafon Mikro",
          value: "s.d. Rp 100 Jt",
          isBlue: false,
        },
        {
          icon: "🏢",
          label: "Plafon Kecil",
          value: "> 100 Jt – 500 Jt",
          isBlue: false,
        },
        {
          icon: "%",
          label: "Suku Bunga",
          value: "6,00% p.a. Flat",
          isBlue: true,
        },
      ],
      boxes: [
        {
          icon: "🎯",
          title: "Sasaran, Jenis & Tujuan Kredit",
          items: [
            {
              label: "Sasaran Debitur",
              text: "Pengusaha mikro & kecil (perorangan/badan usaha), usaha produktif berjalan min. 6 bulan.",
            },
            {
              label: "Pilihan Plafon",
              text: "KUR Mikro (Rp 10 Jt – Rp 100 Jt) dan KUR Kecil (> Rp 100 Jt – Rp 500 Jt).",
            },
            {
              label: "Tujuan Penggunaan",
              text: "Modal kerja (pembelian persediaan, bahan baku, operasional) & investasi (peremajaan alat, perluasan gerai).",
            },
          ],
        },
        {
          icon: "🛡",
          title: "Tenor, Bunga & Ketentuan Agunan",
          items: [
            {
              label: "Tenor Modal Kerja",
              text: "6 – 48 bulan (maksimal 4 tahun masa pinjaman).",
            },
            {
              label: "Tenor Investasi",
              text: "6 – 60 bulan (maksimal 5 tahun masa pinjaman).",
            },
            {
              label: "Suku Bunga",
              text: "6,00% per tahun (efektif / anuitas tahunan).",
            },
            {
              label: "Ketentuan Agunan",
              text: "Plafon s.d. Rp 100 Jt tanpa agunan fisik tambahan. Di atas Rp 100 Jt menyertakan SHM/SHGB, kios, BPKB kendaraan, atau mesin usaha.",
            },
          ],
        },
        {
          icon: "🧾",
          title: "Rincian Biaya Transparan",
          items: [
            { label: "Biaya Provisi", text: "Rp 0 (Bebas Biaya / Gratis)." },
            {
              label: "Biaya Administrasi",
              text: "Rp 0 (Bebas Biaya / Gratis).",
            },
            {
              label: "Biaya Tambahan Lainnya",
              text: "Jasa notaris, penilaian agunan (appraisal), serta premi asuransi jiwa/kredit sesuai tarif institusi penjamin.",
            },
            {
              label: "Denda Keterlambatan",
              text: "Dikenakan sesuai klausul baku perjanjian kredit Bank Samudana.",
            },
          ],
        },
        {
          icon: "📋",
          title: "Persyaratan Pengajuan",
          items: [
            {
              label: "Kualifikasi Umum",
              text: "WNI ber-KTP-el (min. 21 thn / sudah menikah), tidak sedang memiliki kredit modal kerja produktif perbankan lain.",
            },
            {
              label: "Berkas Perorangan",
              text: "KTP-el debitur & pasangan, KK, NPWP (> Rp 50 Jt), Surat Keterangan Usaha (SKU) / NIB.",
            },
            {
              label: "Badan Usaha",
              text: "Akta pendirian, KTP pengurus, NPWP perusahaan, NIB & kepesertaan BPJS Ketenagakerjaan aktif.",
            },
            {
              label: "Rekening Operasional",
              text: "Memiliki Giro / Tabungan Samudana Utama dengan catatan mutasi 3 bulan terakhir.",
            },
          ],
        },
      ],
    },

    kkb: {
      kicker: "🚗 KREDIT KENDARAAN • BUNGA FLAT TETAP",
      kickerBlue: true,
      title: "Kredit Kendaraan Bermotor (KKB) Samudana",
      subtitle:
        "Fasilitas kredit untuk membeli kendaraan bermotor. Kendaraan yang dibeli menjadi agunan dengan pembayaran uang muka (DP) di awal dan angsuran bulanan tetap.",
      ctaText: "Ajukan KKB Samudana Sekarang →",
      highlights: [
        {
          icon: "💵",
          label: "",
          value: "Plafon Rp 10 Jt – Rp 500 Jt",
          isBlue: false,
        },
        { icon: "⊕", label: "", value: "DP Mulai 20%", isBlue: false },
        { icon: "✓", label: "", value: "Provisi Rp 0 (Online)", isBlue: true },
      ],
      boxes: [
        {
          icon: "👥",
          title: "Sasaran, Tujuan & Uang Muka (DP)",
          items: [
            {
              label: "Sasaran Nasabah",
              text: "Masyarakat berpenghasilan tetap, wiraswasta, dan profesional.",
            },
            {
              label: "Tujuan Kredit",
              text: "Pembelian mobil baru, mobil bekas, dan sepeda motor baru.",
            },
            {
              label: "Uang Muka Minimal",
              text: "Mobil baru 20%, Mobil bekas 30%, Sepeda motor baru 20% dari harga.",
            },
            {
              label: "Agunan",
              text: "Kendaraan yang dibiayai (BPKB dijaminkan di Samudana & diikat fidusia).",
            },
          ],
        },
        {
          icon: "%",
          title: "Plafon, Tenor & Suku Bunga Flat/Tahun",
          items: [
            {
              label: "Plafon & Tenor",
              text: "Rp 10.000.000 – Rp 500.000.000 | Tenor: 12–60 bln.",
            },
            {
              label: "Bunga",
              text: "1 thn 2,00% | 2 thn 2,75% | 3 thn 3,25% | 4 thn 4,00% | 5 thn 4,75%.",
            },
          ],
        },
        {
          icon: "🧾",
          title: "Rincian Biaya & Pihak Ketiga",
          items: [
            {
              label: "Provisi & Administrasi",
              text: "Provisi Rp 0 (pengajuan online via website) | Admin Rp 0.",
            },
            {
              label: "Denda & Pelunasan",
              text: "Denda 0,25%/hari | Pelunasan dipercepat 2,00% dari sisa pokok.",
            },
            {
              label: "Biaya Pihak Ketiga",
              text: "Fidusia & notaris (sesuai pokok utang), e-Materai Rp 10.000, premi asuransi kendaraan (komprehensif thn ke-1, min. TLO thn berikutnya), & asuransi jiwa kredit (opsional).",
            },
          ],
        },
        {
          icon: "📋",
          title: "Persyaratan Pengajuan",
          items: [
            {
              label: "Kriteria",
              text: "WNI, usia min. 21 thn (atau sudah menikah) dan maks. 65 thn saat kredit lunas.",
            },
            {
              label: "Masa Kerja / Usaha",
              text: "Karyawan tetap min. 1 tahun bekerja, atau wiraswasta dengan usaha berjalan min. 2 tahun.",
            },
            {
              label: "Berkas Dokumen",
              text: "KTP pemohon & pasangan, KK, NPWP, slip gaji 3 bln (karyawan) / SKU & mutasi 3 bln.",
            },
            {
              label: "Rekening",
              text: "Rekening TAMA/Giro Samudana (autodebet), rasio angsuran maks. 40% penghasilan.",
            },
          ],
        },
      ],
    },

    kmk: {
      kicker: "💼 PEMBIAYAAN USAHA • PLAFON S.D. RP 1 MILIAR",
      kickerBlue: false,
      title: "Kredit Modal Kerja (KMK) Samudana",
      subtitle:
        "Fasilitas kredit untuk membiayai kebutuhan operasional usaha sehari-hari, dibayar dengan angsuran bulanan selama jangka waktu tertentu.",
      ctaText: "Ajukan KMK Samudana Sekarang →",
      highlights: [
        {
          icon: "💵",
          label: "",
          value: "Plafon Rp 50 Jt – Rp 1 Miliar",
          isBlue: false,
        },
        { icon: "📅", label: "", value: "Tenor 12 – 60 Bulan", isBlue: false },
        { icon: "%", label: "", value: "Bunga 10,50% p.a. Flat", isBlue: true },
      ],
      boxes: [
        {
          icon: "🏢",
          title: "Sasaran & Tujuan Kredit",
          items: [
            {
              label: "Sasaran Nasabah",
              text: "Pengusaha dan pelaku usaha (perorangan maupun badan usaha) yang usahanya sudah berjalan dan membutuhkan dana lebih besar dari plafon KUR.",
            },
            {
              label: "Tujuan Kredit",
              text: "Pembelian stok barang dan bahan baku, pembiayaan piutang usaha, serta biaya operasional sehari-hari.",
            },
          ],
        },
        {
          icon: "🛡",
          title: "Plafon, Tenor, Bunga & Agunan",
          items: [
            {
              label: "Plafon & Tenor",
              text: "Rp 50.000.000 – Rp 1.000.000.000 | Tenor fleksibel 12 – 60 bulan.",
            },
            {
              label: "Suku Bunga",
              text: "10,50% per tahun (efektif, dapat disesuaikan mengikuti suku bunga acuan pasar).",
            },
            {
              label: "Agunan",
              text: "Properti (SHM/SHGB), armada transportasi usaha, atau deposito Samudana min. 100% plafon.",
            },
          ],
        },
        {
          icon: "🧾",
          title: "Rincian Biaya & Pihak Ketiga",
          items: [
            {
              label: "Provisi & Administrasi",
              text: "Provisi 1,00% plafon | Administrasi Rp 500.000 per fasilitas.",
            },
            {
              label: "Denda Keterlambatan",
              text: "0,25% per hari dari nominal angsuran yang tertunggak.",
            },
            {
              label: "Pelunasan Dipercepat",
              text: "Dikenakan penalti 1,00% dari sisa baki debet pokok.",
            },
            {
              label: "Biaya Notaris & Appraisal",
              text: "Biaya pengikatan agunan APHT/Fidusia serta asuransi agunan.",
            },
          ],
        },
        {
          icon: "📋",
          title: "Persyaratan Pengajuan",
          items: [
            {
              label: "Kriteria Pemohon",
              text: "WNI, usia 21–65 thn saat lunas, profil bersih SLIK OJK, usaha aktif min. 2 thn.",
            },
            {
              label: "Dokumen Legalitas",
              text: "KTP debitur & pasangan, KK, NPWP, NIB/SKU, dan Akta (Badan Usaha).",
            },
            {
              label: "Rekening & Keuangan",
              text: "Rekening koran 3–4 bln terakhir, neraca/laba rugi, & Giro Samudana.",
            },
          ],
        },
      ],
    },
  };

  // Tab filter kategori produk
  document.querySelectorAll(".kredit-tab-btn").forEach((tab) => {
    tab.addEventListener("click", () => {
      document
        .querySelectorAll(".kredit-tab-btn")
        .forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");

      const filter = tab.dataset.kreditFilter;
      document.querySelectorAll(".kredit-product-card").forEach((card) => {
        card.hidden = filter !== "all" && card.dataset.category !== filter;
      });
    });
  });

  // Buka Modal Detail
  const kdModal = document.getElementById("kreditDetailModal");
  const kdKicker = document.getElementById("kdModalKicker");
  const kdTitle = document.getElementById("kdModalTitle");
  const kdSubtitle = document.getElementById("kdModalSubtitle");
  const kdHighlightsRow = document.getElementById("kdHighlightsRow");
  const kdBoxesGrid = document.getElementById("kdBoxesGrid");
  const kdApplyGformBtn = document.getElementById("kdApplyGformBtn");

  document.querySelectorAll("[data-open-kredit-detail]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.openKreditDetail;
      const data = kreditModalCatalog[key];
      if (!data) return;

      kdKicker.textContent = data.kicker;
      kdKicker.classList.toggle("is-blue", data.kickerBlue);
      kdTitle.textContent = data.title;
      kdSubtitle.textContent = data.subtitle;
      kdApplyGformBtn.textContent = data.ctaText;
      kdApplyGformBtn.setAttribute("href", SAMUDANA_KREDIT_GFORM_URL);

      kdHighlightsRow.innerHTML = data.highlights
        .map(
          (hl) => `
          <div class="kd-highlight-chip">
            <span class="kd-hl-icon">${hl.icon}</span>
            <div>
              ${hl.label ? `<small>${hl.label}</small>` : ""}
              <strong class="${hl.isBlue ? "is-blue" : ""}">${hl.value}</strong>
            </div>
          </div>
        `,
        )
        .join("");

      kdBoxesGrid.innerHTML = data.boxes
        .map(
          (box) => `
          <div class="kd-info-box">
            <div class="kd-box-head">
              <span class="kd-box-icon">${box.icon}</span>
              <h3>${box.title}</h3>
            </div>
            <ul class="kd-bullet-list">
              ${box.items
                .map((it) =>
                  it.label
                    ? `<li><strong>${it.label}:</strong> ${it.text}</li>`
                    : `<li>${it.text}</li>`,
                )
                .join("")}
            </ul>
          </div>
        `,
        )
        .join("");

      kdModal.hidden = false;
    });
  });

  // Tutup Modal
  function closeKreditDetailModal() {
    kdModal.hidden = true;
  }

  document
    .getElementById("kdCloseTopBtn")
    ?.addEventListener("click", closeKreditDetailModal);
  document
    .getElementById("kdCloseBottomBtn")
    ?.addEventListener("click", closeKreditDetailModal);
  kdModal?.addEventListener("click", (e) => {
    if (e.target === kdModal) closeKreditDetailModal();
  });

  // Tombol Ajukan di kartu luar (scroll ke bagian Simulasi Angsuran di bawah)
  document.querySelectorAll(".btn-kredit-apply").forEach((btn) => {
    btn.addEventListener("click", () => {
      const productKey = btn.dataset.selectSimulasi;
      const selectEl = document.getElementById("simulasiProductSelect");
      if (selectEl) {
        selectEl.value = productKey;
        selectEl.dispatchEvent(new Event("change"));
        selectEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  });
}
// ================= 17. KALKULATOR SIMULASI ANGSURAN KREDIT DINAMIS =================
const simulasiProductSelect = document.getElementById("simulasiProductSelect");

if (simulasiProductSelect) {
  const SIMULASI_GFORM_URL = "https://forms.gle/5YjVdp5NbWmsR4Re7";

  function formatRupiahNumber(num) {
    return Math.round(num).toLocaleString("id-ID");
  }

  function formatJutaShort(num) {
    if (num >= 1000000000) {
      const m = num / 1000000000;
      return `Rp ${Number.isInteger(m) ? m : m.toFixed(1).replace(".", ",")} Miliar`;
    }
    const jt = num / 1000000;
    return `Rp ${Number.isInteger(jt) ? jt : jt.toFixed(1).replace(".", ",")} Jt`;
  }

  const simulasiProductsConfig = {
    kur: {
      icon: "🏪",
      amountLabel: "Nominal Pinjaman",
      maxBadge: "Maks. Rp 500 Jt",
      min: 10000000,
      max: 500000000,
      step: 5000000,
      defaultAmount: 50000000,
      tenors: [6, 12, 24, 36, 48, 60],
      defaultTenor: 24,
      methodBadge: "Bunga Flat",
      showChoiceScale: true,
      getTierPill: (amount) =>
        amount <= 100000000 ? "KUR Mikro" : "KUR Kecil",
      infoHtml:
        "Suku bunga acuan KUR: <strong>6,00% efektif per tahun.</strong> Bebas biaya provisi &amp; administrasi (KUR Mikro s.d. Rp 100 Jt tanpa agunan tambahan).",
      getDisclaimer: (amount) =>
        amount <= 100000000
          ? "Simulasi bersifat estimasi untuk KUR Mikro (usaha berjalan min. 6 bulan). Biaya e-Materai Rp 10.000 & asuransi mengikuti ketentuan."
          : "Simulasi bersifat estimasi untuk KUR Kecil (> Rp 100 Jt – Rp 500 Jt dengan agunan tambahan). Biaya notaris & appraisal mengikuti ketentuan.",
      calculate: (P, n) => {
        const annualRate = 0.06;
        const r = annualRate / 12;
        const monthly = Math.round((P * r) / (1 - Math.pow(1 + r, -n)));
        const avgPrincipal = Math.round(P / n);
        const avgInterest = monthly - avgPrincipal;
        return {
          monthly,
          rows: [
            {
              label: "Rata-rata Pokok:",
              value: `Rp ${formatRupiahNumber(avgPrincipal)} / bln`,
            },
            {
              label: "Rata-rata Bunga (6% Efektif):",
              value: `Rp ${formatRupiahNumber(avgInterest)} / bln`,
            },
            { label: "Biaya Provisi:", value: "Rp 0 (Gratis)", isGreen: true },
            { label: "Biaya Admin:", value: "Rp 0 (Gratis)", isGreen: true },
          ],
        };
      },
    },

    kkb: {
      icon: "🚗",
      amountLabel: "Pokok Pembiayaan (Setelah DP 20%)",
      maxBadge: "Maks. Rp 500 Jt",
      min: 10000000,
      max: 500000000,
      step: 5000000,
      defaultAmount: 160000000,
      tenors: [12, 24, 36, 48, 60],
      defaultTenor: 36,
      methodBadge: "Bunga Flat Tetap",
      showChoiceScale: true,
      getTierPill: (amount) =>
        `Harga OTR: ${formatJutaShort(Math.round(amount / 0.8))}`,
      infoHtml:
        "Simulasi Mobil Baru (DP min. 20%, bunga flat 3,25%/tahun untuk tenor 36 bulan). Bebas biaya provisi &amp; administrasi via online.",
      getDisclaimer: () =>
        "Simulasi bersifat estimasi. BPKB dijaminkan dengan pengikatan fidusia dan total angsuran maksimal 40% dari penghasilan bulanan.",
      calculate: (P, n) => {
        const rateByMonths = { 12: 2.0, 24: 2.75, 36: 3.25, 48: 4.0, 60: 4.75 };
        const annualPct = rateByMonths[n] || 3.25;
        const years = n / 12;
        const principalPerMonth = Math.round(P / n);
        const interestPerMonth = Math.round(
          (P * (annualPct / 100) * years) / n,
        );
        const monthly = principalPerMonth + interestPerMonth;
        const rateLabel = annualPct.toFixed(2).replace(".", ",");
        return {
          monthly,
          rows: [
            {
              label: "Pokok Pinjaman:",
              value: `Rp ${formatRupiahNumber(principalPerMonth)} / bln`,
            },
            {
              label: `Bunga (${rateLabel}% Flat/Thn):`,
              value: `Rp ${formatRupiahNumber(interestPerMonth)} / bln`,
            },
            {
              label: "Biaya Provisi (Online):",
              value: "Rp 0 (Gratis)",
              isGreen: true,
            },
            { label: "Biaya Admin:", value: "Rp 0 (Gratis)", isGreen: true },
          ],
        };
      },
    },

    kta: {
      icon: "💳",
      amountLabel: "Nominal Pinjaman",
      maxBadge: "Maks. Rp 100 Jt",
      min: 5000000,
      max: 100000000,
      step: 1000000,
      defaultAmount: 20000000,
      tenors: [6, 12, 24, 36, 48, 60],
      defaultTenor: 12,
      methodBadge: "Bunga Flat",
      showChoiceScale: false,
      getTierPill: () => "",
      infoHtml:
        "Suku bunga acuan KTA: 0,85% flat per bulan. Bebas biaya administrasi untuk pengajuan online.",
      getDisclaimer: () =>
        "Simulasi bersifat estimasi. Total angsuran maksimal yang disarankan adalah 40% dari total penghasilan bulanan debitur.",
      calculate: (P, n) => {
        const monthlyRate = 0.0085;
        const principalPerMonth = Math.round(P / n);
        const interestPerMonth = Math.round(P * monthlyRate);
        const monthly = principalPerMonth + interestPerMonth;
        const provisi = Math.max(100000, Math.round(P * 0.01));
        return {
          monthly,
          rows: [
            {
              label: "Pokok Pinjaman:",
              value: `Rp ${formatRupiahNumber(principalPerMonth)} / bln`,
            },
            {
              label: "Bunga (0,85% Flat):",
              value: `Rp ${formatRupiahNumber(interestPerMonth)} / bln`,
            },
            {
              label: "Biaya Provisi (1%):",
              value: `Rp ${formatRupiahNumber(provisi)}`,
            },
            { label: "Biaya Admin:", value: "Rp 0" },
          ],
        };
      },
    },

    kmk: {
      icon: "🏢",
      amountLabel: "Nominal Pinjaman",
      maxBadge: "Maks. Rp 1 Miliar",
      min: 50000000,
      max: 1000000000,
      step: 10000000,
      defaultAmount: 150000000,
      tenors: [12, 24, 36, 48, 60],
      defaultTenor: 24,
      methodBadge: "Bungan Flat",
      showChoiceScale: true,
      getTierPill: () => "KMK Mikro & Usaha",
      infoHtml:
        "Suku bunga acuan KMK: <strong>10,50% efektif per tahun</strong> (mengikuti suku bunga pasar). Wajib agunan minimal 100% dari plafon &amp; rekening Giro Samudana.",
      getDisclaimer: () =>
        "Simulasi bersifat estimasi untuk usaha berjalan minimal 2 tahun. Biaya notaris, appraisal, dan asuransi agunan dibayar ke pihak ketiga.",
      calculate: (P, n) => {
        const annualRate = 0.105;
        const r = annualRate / 12;
        const monthly = Math.round((P * r) / (1 - Math.pow(1 + r, -n)));
        const avgPrincipal = Math.round(P / n);
        const avgInterest = monthly - avgPrincipal;
        const provisi = Math.round(P * 0.01);
        return {
          monthly,
          rows: [
            {
              label: "Rata-rata Pokok:",
              value: `Rp ${formatRupiahNumber(avgPrincipal)} / bln`,
            },
            {
              label: "Rata-rata Bunga (10,5% Efektif):",
              value: `Rp ${formatRupiahNumber(avgInterest)} / bln`,
            },
            {
              label: "Biaya Provisi (1,00%):",
              value: `Rp ${formatRupiahNumber(provisi)}`,
            },
            { label: "Biaya Admin:", value: "Rp 500.000" },
          ],
        };
      },
    },
  };

  let activeProductKey = "kur";
  let activeAmount = simulasiProductsConfig.kur.defaultAmount;
  let activeTenor = simulasiProductsConfig.kur.defaultTenor;

  const simProductIcon = document.getElementById("simProductIcon");
  const simAmountLabel = document.getElementById("simAmountLabel");
  const simMaxBadge = document.getElementById("simMaxBadge");
  const simAmountInput = document.getElementById("simAmountInput");
  const simTierPill = document.getElementById("simTierPill");
  const simAmountSlider = document.getElementById("simAmountSlider");
  const simMinLabel = document.getElementById("simMinLabel");
  const simChoiceLabel = document.getElementById("simChoiceLabel");
  const simMaxLabel = document.getElementById("simMaxLabel");
  const simTenorPills = document.getElementById("simTenorPills");
  const simInfoText = document.getElementById("simInfoText");
  const simMethodBadge = document.getElementById("simMethodBadge");
  const simMonthlyTotal = document.getElementById("simMonthlyTotal");
  const simTenorCaption = document.getElementById("simTenorCaption");
  const simBreakdownList = document.getElementById("simBreakdownList");
  const simDisclaimerText = document.getElementById("simDisclaimerText");
  const simApplyGformBtn = document.getElementById("simApplyGformBtn");

  simApplyGformBtn?.setAttribute("href", SIMULASI_GFORM_URL);

  function renderSimulasiResult() {
    const cfg = simulasiProductsConfig[activeProductKey];
    const clampedAmount = Math.min(cfg.max, Math.max(cfg.min, activeAmount));
    activeAmount = clampedAmount;

    simAmountInput.value = formatRupiahNumber(clampedAmount);
    simAmountSlider.value = clampedAmount;

    const pillText = cfg.getTierPill(clampedAmount);
    if (pillText) {
      simTierPill.hidden = false;
      simTierPill.textContent = pillText;
    } else {
      simTierPill.hidden = true;
    }

    if (cfg.showChoiceScale) {
      simChoiceLabel.hidden = false;
      simChoiceLabel.textContent = `${formatJutaShort(clampedAmount)} (Pilihan)`;
    } else {
      simChoiceLabel.hidden = true;
    }

    if (activeProductKey === "kkb") {
      const rateByMonths = {
        12: "2,00%",
        24: "2,75%",
        36: "3,25%",
        48: "4,00%",
        60: "4,75%",
      };
      simInfoText.innerHTML = `Simulasi Mobil Baru (DP min. 20%, bunga flat ${rateByMonths[activeTenor] || "3,25%"}/tahun untuk tenor ${activeTenor} bulan). Bebas biaya provisi &amp; administrasi via online.`;
    }

    const res = cfg.calculate(clampedAmount, activeTenor);
    simMonthlyTotal.textContent = `Rp ${formatRupiahNumber(res.monthly)}`;
    simTenorCaption.textContent = `/ bulan (Tenor ${activeTenor} Bulan)`;
    simDisclaimerText.textContent = cfg.getDisclaimer(clampedAmount);

    simBreakdownList.innerHTML = res.rows
      .map(
        (r) => `
        <div class="sim-bk-row">
          <span>${r.label}</span>
          <strong class="${r.isGreen ? "is-green" : ""}">${r.value}</strong>
        </div>
      `,
      )
      .join("");
  }

  function loadSimulasiProduct(key) {
    const cfg = simulasiProductsConfig[key];
    if (!cfg) return;

    activeProductKey = key;
    activeAmount = cfg.defaultAmount;
    activeTenor = cfg.defaultTenor;

    simProductIcon.textContent = cfg.icon;
    simAmountLabel.textContent = cfg.amountLabel;
    simMaxBadge.textContent = cfg.maxBadge;
    simMethodBadge.textContent = cfg.methodBadge;
    simInfoText.innerHTML = cfg.infoHtml;

    simAmountSlider.min = cfg.min;
    simAmountSlider.max = cfg.max;
    simAmountSlider.step = cfg.step;
    simMinLabel.textContent = formatJutaShort(cfg.min);
    simMaxLabel.textContent = formatJutaShort(cfg.max);

    simTenorPills.innerHTML = cfg.tenors
      .map(
        (m) => `
        <button type="button" class="sim-tenor-btn ${m === activeTenor ? "is-active" : ""}" data-tenor="${m}">
          ${m} Bln
        </button>
      `,
      )
      .join("");

    simTenorPills.querySelectorAll(".sim-tenor-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        simTenorPills
          .querySelectorAll(".sim-tenor-btn")
          .forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        activeTenor = Number(btn.dataset.tenor);
        renderSimulasiResult();
      });
    });

    renderSimulasiResult();
  }

  simulasiProductSelect.addEventListener("change", (e) => {
    loadSimulasiProduct(e.target.value);
  });

  simAmountSlider.addEventListener("input", (e) => {
    activeAmount = Number(e.target.value);
    renderSimulasiResult();
  });

  simAmountInput.addEventListener("input", (e) => {
    const rawDigits = e.target.value.replace(/\D/g, "");
    const parsed = rawDigits ? Number(rawDigits) : 0;
    e.target.value = rawDigits ? formatRupiahNumber(parsed) : "";
    if (parsed > 0) {
      const cfg = simulasiProductsConfig[activeProductKey];
      activeAmount = Math.min(cfg.max, parsed);
      if (activeAmount >= cfg.min) {
        renderSimulasiResult();
      }
    }
  });

  simAmountInput.addEventListener("blur", () => {
    const cfg = simulasiProductsConfig[activeProductKey];
    const rawDigits = simAmountInput.value.replace(/\D/g, "");
    const parsed = rawDigits ? Number(rawDigits) : cfg.min;
    activeAmount = Math.min(cfg.max, Math.max(cfg.min, parsed));
    renderSimulasiResult();
  });

  // Inisialisasi awal dengan KUR
  loadSimulasiProduct("kur");
}
// ================= 18. SIMULASI IMBAL HASIL DEPOSITO (HALAMAN SIMPANAN) =================
const depAmountInput = document.getElementById("depAmountInput");

if (depAmountInput) {
  const MIN_DEPOSITO = 1000000; // Minimum penempatan Rp 1.000.000
  const MAX_DEPOSITO = 2000000000; // Maksimum penjaminan LPS Rp 2.000.000.000
  const TAX_THRESHOLD = 7500000; // Pajak PPh 20% untuk penempatan > Rp 7.500.000
  const TAX_RATE = 0.2;
  const OPENING_FEE = 20000; // Biaya pembukaan deposito Rp 20.000
  const EARLY_PENALTY_RATE = 0.005; // Penalti pencairan sebelum jatuh tempo 0,5% pokok

  const depAmountSlider = document.getElementById("depAmountSlider");
  const depChoiceLabel = document.getElementById("depChoiceLabel");
  const depAroSelect = document.getElementById("depAroSelect");
  const depInfoCalloutText = document.getElementById("depInfoCalloutText");
  const depStatusBadge = document.getElementById("depStatusBadge");
  const depMaturityTotal = document.getElementById("depMaturityTotal");
  const depSubCaption = document.getElementById("depSubCaption");
  const depResPrincipal = document.getElementById("depResPrincipal");
  const depGrossLabel = document.getElementById("depGrossLabel");
  const depResGross = document.getElementById("depResGross");
  const depTaxLabel = document.getElementById("depTaxLabel");
  const depResTax = document.getElementById("depResTax");
  const depResNet = document.getElementById("depResNet");
  const depDisclaimerText = document.getElementById("depDisclaimerText");

  let depAmount = 10000000;
  let depMonths = 12;
  let depAnnualRate = 3.75;

  function fmtRupiah(val) {
    return Math.round(val).toLocaleString("id-ID");
  }

  function fmtShortLabel(val) {
    if (val >= 1000000000) {
      const m = val / 1000000000;
      return `Rp ${Number.isInteger(m) ? m : m.toFixed(1).replace(".", ",")} Miliar`;
    }
    const jt = val / 1000000;
    return `Rp ${Number.isInteger(jt) ? jt : jt.toFixed(1).replace(".", ",")} Jt`;
  }

  const aroNotes = {
    "aro-pokok":
      "Mode ARO Pokok: Pada saat jatuh tempo, pokok deposito diperpanjang otomatis dan bunga bersih ditransfer ke rekening utama.",
    "non-aro":
      "Mode Non-ARO: Pada saat jatuh tempo, seluruh pokok dan bunga bersih langsung dicairkan ke rekening Tabungan Samudana.",
    "aro-plus":
      "Mode ARO Pokok + Bunga: Pokok dan bunga bersih digulung otomatis menjadi pokok deposito baru pada periode berikutnya.",
  };

  function updateDepositoSimulation() {
    depAmount = Math.min(MAX_DEPOSITO, Math.max(MIN_DEPOSITO, depAmount));
    depAmountInput.value = fmtRupiah(depAmount);
    depAmountSlider.value = depAmount;
    depChoiceLabel.textContent = `${fmtShortLabel(depAmount)} (Pilihan)`;

    const rateStr = `${depAnnualRate.toFixed(2).replace(".", ",")}%`;

    // Rumus Bunga Kotor: Pokok x Suku Bunga p.a. x (Bulan / 12)
    const grossInterest = Math.round(
      depAmount * (depAnnualRate / 100) * (depMonths / 12),
    );

    // Pajak Bunga 20% hanya untuk penempatan > Rp 7.500.000
    const isTaxable = depAmount > TAX_THRESHOLD;
    const taxAmount = isTaxable ? Math.round(grossInterest * TAX_RATE) : 0;
    const netInterest = grossInterest - taxAmount;
    const maturityTotal = depAmount + netInterest;
    const earlyPenalty = Math.round(depAmount * EARLY_PENALTY_RATE);

    depStatusBadge.textContent = depMonths >= 12 ? "Optimal" : "Fleksibel";
    depMaturityTotal.textContent = `Rp ${fmtRupiah(maturityTotal)}`;
    depSubCaption.textContent = `/ jatuh tempo (Tenor ${depMonths} Bulan • ${rateStr} p.a.)`;

    depResPrincipal.textContent = `Rp ${fmtRupiah(depAmount)}`;
    depGrossLabel.textContent = `Bunga Kotor (${rateStr} p.a.):`;
    depResGross.textContent = `Rp ${fmtRupiah(grossInterest)}`;

    if (isTaxable) {
      depTaxLabel.textContent = "Pajak Bunga (20%):";
      depResTax.textContent = `- Rp ${fmtRupiah(taxAmount)}`;
      depResTax.classList.add("is-red");
    } else {
      depTaxLabel.textContent = "Pajak Bunga (0%):";
      depResTax.textContent = "Rp 0 (Bebas Pajak)";
      depResTax.classList.remove("is-red");
    }

    depResNet.textContent = `Rp ${fmtRupiah(netInterest)}`;

    depInfoCalloutText.innerHTML = `Suku bunga acuan Deposito (${depMonths} Bln): <strong>${rateStr} p.a.</strong> Biaya pembukaan deposito <strong>Rp ${fmtRupiah(OPENING_FEE)}</strong>. Pencairan sebelum jatuh tempo dikenakan penalti <strong>0,5%</strong> (Rp ${fmtRupiah(earlyPenalty)}).`;

    depDisclaimerText.textContent = `${aroNotes[depAroSelect.value]} Bunga di atas Rp 7,5 juta dikenakan pajak 20%, penalti pencairan awal 0,5% dari pokok, dan dijamin LPS s.d. Rp 2 Miliar.`;
  }

  depAmountSlider.addEventListener("input", (e) => {
    depAmount = Number(e.target.value);
    updateDepositoSimulation();
  });

  depAmountInput.addEventListener("input", (e) => {
    const digits = e.target.value.replace(/\D/g, "");
    const parsed = digits ? Number(digits) : 0;
    e.target.value = digits ? fmtRupiah(parsed) : "";
    if (parsed >= MIN_DEPOSITO) {
      depAmount = Math.min(MAX_DEPOSITO, parsed);
      updateDepositoSimulation();
    }
  });

  depAmountInput.addEventListener("blur", () => {
    const digits = depAmountInput.value.replace(/\D/g, "");
    depAmount = digits ? Number(digits) : MIN_DEPOSITO;
    updateDepositoSimulation();
  });

  document.querySelectorAll(".dep-tenor-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".dep-tenor-pill").forEach((b) => {
        b.classList.remove("is-active");
        b.textContent = `${b.dataset.months} Bln`;
      });
      btn.classList.add("is-active");
      depMonths = Number(btn.dataset.months);
      depAnnualRate = Number(btn.dataset.rate);
      btn.textContent = `✓ ${depMonths} Bln`;
      updateDepositoSimulation();
    });
  });

  depAroSelect.addEventListener("change", updateDepositoSimulation);

  // Inisialisasi awal (Rp 10.000.000, 12 Bulan, 3,75% p.a.)
  updateDepositoSimulation();
}
const pinInput = document.getElementById("pinInput");

if (pinInput) {
  pinInput.addEventListener("input", () => {
    pinInput.value = pinInput.value.replace(/\D/g, "").slice(0, 6);
  });
}