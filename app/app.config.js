// app.json tetap sumber utama; berkas ini hanya menambah hal yang bergantung lingkungan.
module.exports = ({ config }) => {
  const apiUrl = process.env.PETAK_API_URL || config.extra.apiUrl;
  return { ...config,
    extra: { ...config.extra, apiUrl },
    // HTTP biasa hanya diizinkan bila alamat server memang http:// (uji di jaringan lokal).
    plugins: [...config.plugins, ['expo-build-properties', { android: { usesCleartextTraffic: /^http:\/\//.test(apiUrl) } }]],
    // Penanda /__BASE__ diganti server dengan BASE_PATH saat dijalankan.
    experiments: process.env.PETAK_WEB ? { baseUrl: '/__BASE__' } : undefined };
};
