// ========================================
// OUR WEEKLY DATE - SUPABASE SPIN SYSTEM
// SPIN KHUSUS HARI SABTU (WITA)
// ========================================


// ========================================
// 1. DAFTAR NOMINAL SPIN
// ========================================

const nominal = [];

for (let i = 0; i <= 100; i += 5) {
    nominal.push(i * 1000);
}


// ========================================
// 2. MENGAMBIL ELEMEN HTML
// ========================================

const wheel = document.getElementById("wheel");
const spinButton = document.getElementById("spinButton");
const result = document.getElementById("result");
const monthlyTotalElement = document.getElementById("monthlyTotal");
const totalSpinElement = document.getElementById("totalSpin");
const weeklyStatusElement = document.getElementById("weeklyStatus");
const historyList = document.getElementById("historyList");


// ========================================
// 3. MEMASTIKAN SUPABASE TERHUBUNG
// ========================================

const db = window.supabaseClient;

if (!db) {
    alert("Koneksi Supabase belum tersedia. Periksa file supabase.js!");
    throw new Error("Supabase client tidak ditemukan.");
}


// ========================================
// 4. PENGATURAN RODA
// ========================================

const colors = [
    "#f6a9c9",
    "#ffe0eb",
    "#e9b5ed",
    "#ffd0df",
    "#f4a8c6",
    "#ffe7f0"
];

const segment = 360 / nominal.length;

wheel.style.background = `conic-gradient(
    ${nominal.map((value, index) => {
        const color = colors[index % colors.length];
        return `${color} ${index * segment}deg ${(index + 1) * segment}deg`;
    }).join(",")}
)`;


// Membuat label nominal
nominal.forEach((value, index) => {

    const label = document.createElement("div");

    label.className = "wheel-label";

    label.textContent = value === 0
        ? "0"
        : (value / 1000) + "K";

    const angle = index * segment + segment / 2;

    label.style.transform =
        `rotate(${angle}deg) translateY(-88px) rotate(90deg)`;

    wheel.appendChild(label);

});


// Membuat lingkaran tengah
const center = document.createElement("div");

center.className = "wheel-center";
center.textContent = "💗";

wheel.appendChild(center);


// ========================================
// 5. TANGGAL WITA DAN MINGGU
// ========================================


// Mengambil tanggal berdasarkan zona waktu WITA
function getWitaDate() {

    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Makassar",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const values = {};

    parts.forEach(part => {
        values[part.type] = part.value;
    });

    return `${values.year}-${values.month}-${values.day}`;
}


// Mengecek apakah hari ini Sabtu berdasarkan waktu WITA
function isSaturdayWITA() {

    return new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Makassar",
        weekday: "short"
    }).format(new Date()) === "Sat";

}


// Minggu dimulai hari Senin.
// week_key menggunakan tanggal hari Senin.
function getWeekKey(dateString = getWitaDate()) {

    const date = new Date(dateString + "T00:00:00Z");

    const day = date.getUTCDay();

    const difference = day === 0 ? -6 : 1 - day;

    date.setUTCDate(date.getUTCDate() + difference);

    return date.toISOString().slice(0, 10);

}


// Format tanggal Indonesia
function formatDate(dateString) {

    return new Date(dateString + "T12:00:00Z").toLocaleDateString(
        "id-ID",
        {
            timeZone: "Asia/Makassar",
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

}


// Format rupiah
function formatRupiah(amount) {

    return "Rp " + Number(amount).toLocaleString("id-ID");

}


// ========================================
// 6. DATA RIWAYAT DARI SUPABASE
// ========================================

let history = [];

let currentRotation = 0;

let isSpinning = false;


// Mengambil seluruh riwayat dari database
async function getHistory() {

    const { data, error } = await db
        .from("spin_history")
        .select("id, created_at, week_key, spin_date, amount")
        .order("spin_date", { ascending: false });

    if (error) {
        console.error("Gagal mengambil riwayat:", error);
        throw error;
    }

    return data || [];

}


// ========================================
// 7. MENAMPILKAN RIWAYAT DAN REKAPAN
// ========================================

function renderHistory() {

    const currentWeek = getWeekKey();

    const currentMonth = getWitaDate().slice(0, 7);


    // Menghitung total pengeluaran bulan ini
    const monthlyData = history.filter(item =>
        item.spin_date.startsWith(currentMonth)
    );

    const monthlyTotal = monthlyData.reduce(
        (total, item) => total + Number(item.amount),
        0
    );

    monthlyTotalElement.textContent = formatRupiah(monthlyTotal);


    // Total seluruh spin
    totalSpinElement.textContent = history.length;


    // Mengecek apakah minggu ini sudah spin
    const currentRecord = history.find(
        item => item.week_key === currentWeek
    );


    if (currentRecord) {

        weeklyStatusElement.textContent = "Sudah Spin";

        result.textContent = formatRupiah(
            Number(currentRecord.amount)
        );

        spinButton.disabled = true;

        spinButton.textContent = "SPIN SUDAH DIGUNAKAN 🔒";

    } else {

        result.textContent = "Belum Spin";

        // Tombol hanya aktif pada hari Sabtu
        if (isSaturdayWITA()) {

            weeklyStatusElement.textContent = "Belum Spin";

            spinButton.disabled = false;

            spinButton.textContent = "PUTAR SEKARANG 💗";

        } else {

            weeklyStatusElement.textContent = "Menunggu Sabtu";

            spinButton.disabled = true;

            spinButton.textContent = "SPIN HANYA HARI SABTU 💗";

        }

    }


    // Menampilkan daftar riwayat
    if (history.length === 0) {

        historyList.innerHTML = `
            <p class="empty-history">
                Belum ada riwayat spin 💗
            </p>
        `;

        return;

    }


    const sortedHistory = [...history].sort(
        (a, b) => b.spin_date.localeCompare(a.spin_date)
    );


    historyList.innerHTML = sortedHistory.map(item => `

        <div class="history-item">

            <div>
                <strong>Minggu ${item.week_key}</strong>
                <small>${formatDate(item.spin_date)}</small>
            </div>

            <strong>${formatRupiah(Number(item.amount))}</strong>

        </div>

    `).join("");

}


// ========================================
// 8. MEMUAT DATA SAAT WEBSITE DIBUKA
// ========================================

async function loadHistory() {

    spinButton.disabled = true;

    spinButton.textContent = "MEMUAT DATA...";

    try {

        history = await getHistory();

        renderHistory();

        console.log("Riwayat berhasil dimuat dari Supabase 💗");

    } catch (error) {

        console.error(error);

        result.textContent = "Gagal memuat data";

        spinButton.disabled = true;

        spinButton.textContent = "PERIKSA KONEKSI";

        alert(
            "Riwayat gagal dimuat. Periksa koneksi internet dan pengaturan Supabase."
        );

    }

}


// ========================================
// 9. FUNGSI SPIN
// ========================================

spinButton.addEventListener("click", async function () {

    // Mencegah klik berulang saat proses spin
    if (isSpinning) return;


    // Memastikan spin hanya dilakukan hari Sabtu WITA
    if (!isSaturdayWITA()) {

        alert("Spin hanya bisa dilakukan setiap hari Sabtu ya! 💗");

        renderHistory();

        return;

    }


    isSpinning = true;

    spinButton.disabled = true;

    spinButton.textContent = "MEMERIKSA DATA...";

    result.textContent = "Sedang mempersiapkan spin... 💗";


    try {

        // Mengambil data terbaru dari database
        history = await getHistory();


        const today = getWitaDate();

        const currentWeek = getWeekKey(today);


        // Mengecek apakah minggu ini sudah pernah spin
        const alreadySpun = history.some(
            item => item.week_key === currentWeek
        );


        if (alreadySpun) {

            alert("Kamu sudah melakukan spin minggu ini! 💗");

            renderHistory();

            isSpinning = false;

            return;

        }


        // Mengambil hasil secara acak
        const randomIndex = Math.floor(
            Math.random() * nominal.length
        );

        const selectedNominal = nominal[randomIndex];


        // Menyimpan hasil ke Supabase
        const { data, error } = await db
            .from("spin_history")
            .insert({
                week_key: currentWeek,
                spin_date: today,
                amount: selectedNominal
            })
            .select()
            .single();


        if (error) {

            // Jika perangkat lain sudah lebih dulu melakukan spin
            if (error.code === "23505") {

                history = await getHistory();

                renderHistory();

                alert(
                    "Spin minggu ini sudah digunakan dari perangkat lain! 💗"
                );

                isSpinning = false;

                return;

            }

            throw error;

        }


        // Memperbarui riwayat sementara
        history.unshift(data);

        result.textContent = "Sedang berputar... 💗";


        // Menghitung posisi roda
        const centerAngle =
            randomIndex * segment + segment / 2;

        const currentAngle = currentRotation % 360;

        const adjustment =
            (360 - centerAngle - currentAngle + 360) % 360;

        currentRotation += 360 * 6 + adjustment;


        // Memutar roda
        wheel.style.transform =
            `rotate(${currentRotation}deg)`;


        // Menunggu roda selesai berputar
        setTimeout(() => {

            result.textContent = formatRupiah(selectedNominal);

            renderHistory();

            isSpinning = false;

        }, 5200);


    } catch (error) {

        console.error("Gagal melakukan spin:", error);

        alert(
            "Spin gagal disimpan. Periksa koneksi internet atau pengaturan Supabase, lalu coba lagi."
        );

        result.textContent = "Silakan coba lagi 💗";

        // Kembalikan status tombol sesuai hari dan riwayat
        isSpinning = false;

        try {

            history = await getHistory();

            renderHistory();

        } catch (reloadError) {

            console.error("Gagal memuat ulang riwayat:", reloadError);

            spinButton.disabled = true;

            spinButton.textContent = "PERIKSA KONEKSI";

        }

    }

});


// ========================================
// 10. MENJALANKAN WEBSITE
// ========================================

loadHistory();