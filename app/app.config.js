// app.json tetap sumber utama; berkas ini hanya menambah hal yang bergantung lingkungan.
module.exports = ({ config }) => {
  const apiUrl = process.env.PETAK_API_URL || config.extra.apiUrl;
  const buildArchs = (process.env.PETAK_ANDROID_ARCHS || 'arm64-v8a')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return { ...config,
    extra: { ...config.extra, apiUrl },
    // HTTP biasa hanya diizinkan bila alamat server memang http:// (uji di jaringan lokal).
    plugins: [...config.plugins, ['expo-build-properties', { android: {
      usesCleartextTraffic: /^http:\/\//.test(apiUrl),
      buildArchs,
      enableMinifyInReleaseBuilds: true,
      enableShrinkResourcesInReleaseBuilds: true,
      extraProguardRules: [
        '-keep class com.shopify.reactnative.skia.** { *; }',
        '-keep class expo.modules.** { *; }',
        '-keep class cl.json.** { *; }',
      ].join('\n'),
    } }]],
    // Penanda /__BASE__ diganti server dengan BASE_PATH saat dijalankan.
    experiments: process.env.PETAK_WEB ? { baseUrl: '/__BASE__' } : undefined };
};
