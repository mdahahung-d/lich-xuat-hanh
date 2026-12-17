// Thuật toán âm lịch Hồ Ngọc Đức (múi giờ +7), + Khổng Minh (ngày) + Lý Thuần Phong (giờ).
const INT = Math.floor;
function jdFromDate(dd, mm, yy) {
  const a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
  let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
  if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
  return jd;
}
function newMoon(k) {
  const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = Math.PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 += -0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr) - 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr)) - 0.0074 * Math.sin(dr * (M - Mpr));
  C1 += 0.0004 * Math.sin(dr * (2 * F + M)) - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 += 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  const dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
                     : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return Jd1 + C1 - dt;
}
function sunLongitude(jdn) {
  const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = Math.PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  return L - Math.PI * 2 * INT(L / (Math.PI * 2));
}
const TZ = 7;
const sunSector = (d) => INT(sunLongitude(d - 0.5 - TZ / 24) / Math.PI * 6);
const newMoonDay = (k) => INT(newMoon(k) + 0.5 + TZ / 24);
function lunarMonth11(yy) {
  const k = INT((jdFromDate(31, 12, yy) - 2415021) / 29.530588853);
  let nm = newMoonDay(k);
  if (sunSector(nm) >= 9) nm = newMoonDay(k - 1);
  return nm;
}
function leapOffset(a11) {
  const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last, i = 1, arc = sunSector(newMoonDay(k + i));
  do { last = arc; i++; arc = sunSector(newMoonDay(k + i)); } while (arc !== last && i < 14);
  return i - 1;
}
// Ngày dương có thật và nằm trong khoảng thuật toán đáng tin (1900-2100)?
function ngayHopLe(y, mo, da) {
  if (!(y >= 1900 && y <= 2100)) return false;
  const d = new Date(Date.UTC(y, mo - 1, da));
  return d.getUTCFullYear() === y && d.getUTCMonth() === mo - 1 && d.getUTCDate() === da;
}
// -> {day, month, year, leap}
function solarToLunar(dd, mm, yy) {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = newMoonDay(k + 1);
  if (monthStart > dayNumber) monthStart = newMoonDay(k);
  let a11 = lunarMonth11(yy), b11 = a11, year;
  if (a11 >= monthStart) { year = yy; a11 = lunarMonth11(yy - 1); }
  else { year = yy + 1; b11 = lunarMonth11(yy + 1); }
  const diff = INT((monthStart - a11) / 29);
  let month = diff + 11, leap = 0;
  if (b11 - a11 > 365) {
    const lo = leapOffset(a11);
    if (diff >= lo) { month = diff + 10; if (diff === lo) leap = 1; }
  }
  if (month > 12) month -= 12;
  if (month >= 11 && diff < 4) year -= 1;
  return { day: dayNumber - monthStart + 1, month, year, leap };
}

const NHOM_A = [['Đường Phong', 1, 'Rất tốt, xuất hành thuận lợi, cầu tài như ý.'], ['Kim Khổ', 0, 'Ra đi nhỡ tàu xe, cầu tài không được, dễ mất của.'], ['Kim Đường', 1, 'Xuất hành tốt, lúc về cũng tốt, được người giúp, cầu tài như ý.'], ['Thuần Dương', 1, 'Xuất hành tốt, về cũng tốt, được mọi người giúp đỡ.'], ['Đạo Tặc', 0, 'Xuất hành bị hại, mất của.'], ['Hảo Thượng', 1, 'Xuất hành thuận lợi, làm việc được như ý.']];
const NHOM_B = [['Thiên Đạo', 0, 'Cầu tài nên tránh, có được cũng tốn kém.'], ['Thiên Môn', 1, 'Mọi việc cầu được như ý, thành đạt.'], ['Thiên Dương', 1, 'Xuất hành tốt, cầu tài được tài.'], ['Thiên Tài', 1, 'Nên xuất hành, cầu tài thắng lợi, được người tốt giúp.'], ['Thiên Các', 0, 'Xuất hành xấu, cầu tài không được, đi đường dễ mất cắp.'], ['Thiên Đường', 1, 'Quý nhân phù trợ, buôn bán may mắn.'], ['Thiên Hậu', 0, 'Dễ cãi cọ, tránh tai nạn.'], ['Thiên Thượng', 1, 'Gặp cấp trên thì tuyệt vời, cầu tài được.']];
const NHOM_C = [['Chu Tước', 0, 'Cầu tài xấu, hay mất của, kiện cáo thường đuối lý.'], ['Bạch Hổ Đầu', 1, 'Cầu tài đều được, đi đâu cũng thông đạt.'], ['Bạch Hổ Kiết', 1, 'Cầu tài như ý, đi hướng Nam và Bắc rất thuận lợi.'], ['Bạch Hổ Túc', 0, 'Cấm đi xa, làm việc gì cũng không thành.'], ['Huyền Vũ', 0, 'Hay gặp cãi cọ, việc xấu, không nên đi.'], ['Thanh Long Đầu', 1, 'Nên đi sáng sớm, cầu tài thắng lợi.'], ['Thanh Long Kiết', 1, 'Bốn phương tám hướng đều tốt.'], ['Thanh Long Túc', 0, 'Đi xa không nên, tài lộc xấu, kiện cáo thua.']];
function khongMinh(lunarDay, lunarMonth) {
  const r = lunarMonth % 3;
  const t = r === 1 ? NHOM_A : r === 2 ? NHOM_B : NHOM_C;
  const [ten, tot, y] = t[(lunarDay - 1) % t.length];
  return { ten, tot: !!tot, y };
}

const LTP = [['Tuyệt Lộ', 0, 'Cầu tài không lợi, hay trái ý, ra đi dễ gặp hạn.'], ['Đại An', 1, 'Mọi việc đều tốt, cầu tài nên đi hướng Tây hoặc Nam.'], ['Tốc Hỷ', 1, 'Có niềm vui, cầu tài đi hướng Nam, người đi xa có tin về.'], ['Lưu Niên', 0, 'Mưu sự khó thành, cầu tài mờ mịt, kiện cáo nên hoãn.'], ['Xích Khẩu', 0, 'Hay cãi cọ, nên hoãn việc ra đi.'], ['Tiểu Cát', 1, 'Rất tốt, đi đường gặp may, buôn bán có lợi.']];
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
// chi: 0=Tý..11=Hợi; khắc định đi = chi%6+1
function lyThuanPhong(lunarDay, lunarMonth, chi) {
  const [ten, tot, y] = LTP[(lunarDay + lunarMonth + (chi % 6 + 1) - 2) % 6];
  return { gio: CHI[chi], ten, tot: !!tot, y };
}

if (typeof module !== 'undefined') module.exports = { solarToLunar, ngayHopLe, khongMinh, lyThuanPhong, CHI };
