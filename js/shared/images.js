// Absolute URLs: the same paths are used in HTML, CSS variables and WebGL textures
const asset = (path) => new URL(path, document.baseURI).href;

window.GZ_LOGO = asset('assets/images/club-logo.jpg');
const IMG = {
  hall_ca: asset('assets/images/hall_ca.webp'),
  hall_nx: asset('assets/images/hall_nx.webp'),
  hall_px: asset('assets/images/hall_px.webp'),
  hall_gz: asset('assets/images/hall_gz.webp'),
  gz: asset('assets/images/gz.webp'),
  vip: asset('assets/images/vip.webp'),
  boot: asset('assets/images/boot.webp'),
  p1: asset('assets/images/p1.webp'),
  p2: asset('assets/images/p2.webp'),
  p3: asset('assets/images/p3.webp'),
  p4: asset('assets/images/p4.webp'),
  p5: asset('assets/images/p5.webp'),
  p6: asset('assets/images/p6.webp'),
  p7: asset('assets/images/p7.webp'),
  p8: asset('assets/images/p8.webp'),
  p9: asset('assets/images/p9.webp'),
  p10: asset('assets/images/p10.webp'),
};
