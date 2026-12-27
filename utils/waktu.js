// Server Vercel memakai UTC, sedangkan jadwal terapis memakai WIB (UTC+7).
function hariIniWib() {
    return new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function sudahLewat(tanggal, jam) {
    return new Date(`${tanggal}T${jam}:00+07:00`) <= new Date();
}

module.exports = { hariIniWib, sudahLewat };
