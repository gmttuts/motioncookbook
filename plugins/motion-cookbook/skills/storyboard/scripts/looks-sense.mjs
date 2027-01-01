// What the numbers of looks.md mean for a proposal: where a craft belongs, what makes a serious tool look like a toy,
// what has been seen too often, and which subjects call for which look. Numbers only; the looks themselves are in references/looks.md.
export const PLACE = { 101: 'vietnam', 102: 'vietnam', 103: 'vietnam', 104: 'vietnam', 105: 'vietnam', 106: 'indonesia,turkey,china,thailand,cambodia', 107: 'china,japan,korea,vietnam', 108: 'japan', 109: 'morocco,iran,turkey,spain,arab', 110: 'mexico', 111: 'indonesia,vietnam', 112: 'vietnam,china,netherlands,portugal', 113: 'vietnam,ukraine,palestine,mexico,romania', 114: 'church,france,germany,england', 115: 'italy,greece,turkey' };
export const PLAY = new Set([30, 31, 35, 36, 53, 54, 70, 77, 79, 82, 84, 91, 92, 96, 106, 152, 154, 156, 157, 163]);
// Not for money, health, law or anything a person trusts with their life: proposed only when asked for.
export const LOUD = new Set([20, 23, 27, 60, 61, 72, 80, 81, 83, 86, 94, 97, 100, 105, 120, 121, 130, 138, 145, 147, 149, 161, 165]);
// Seen on too many films; fine with a reason, never as a default.
export const TIRED = new Set([39, 42, 46, 52, 54, 80, 84, 86, 145, 149, 157]);
// Drawn or made by hand, good ground for figures that act (kind "2d").
export const DRAWN = [25, 26, 29, 31, 34, 36, 37, 39, 40, 44, 74, 75, 77, 78, 85, 87, 90, 91, 92, 93, 94, 101, 102, 104, 105, 106, 107, 108, 110, 111, 112, 116];
// Words of the subject, Vietnamese and English, and the looks whose matter already tells that story.
const TOPICS = [
  ['ship, giao hàng, kho, warehouse, deliver, logistic, parcel, box, carton, thùng, kệ, shelf, vận chuyển, freight', [32, 33, 88, 90, 97, 98, 117, 127, 144]],
  ['chợ, market, sạp, stall, shop, store, cửa hàng, bán lẻ, retail, grocer, siêu thị, tạp hóa, trái cây, hoa quả, fruit', [33, 88, 95, 96, 98, 104, 129, 144, 159]],
  ['cà phê, coffee, trà, tea, food, món ăn, đồ ăn, nhà hàng, restaurant, bếp, kitchen, phở, bánh, bread, cơm, quán, beer, rượu, wine, café', [33, 50, 57, 87, 96, 104, 137, 140, 143, 144, 155, 159]],
  ['tiền, money, bank, ngân hàng, pay, thanh toán, finance, tài chính, thuế, tax, invoice, hóa đơn, kế toán, accounting, insurance, bảo hiểm', [1, 5, 16, 33, 88, 89, 98, 127, 129, 131, 170]],
  ['sức khỏe, health, bệnh, clinic, phòng khám, y tế, medical, doctor, bác sĩ, thuốc, cơ thể, body, dna, sinh học, biolog, khoa học, science, lab', [16, 26, 32, 47, 59, 93, 122, 123, 126]],
  ['code, developer, lập trình, api, server, data, dữ liệu, ai, model, agent, cloud, security, bảo mật, terminal, database, phần mềm, software', [2, 8, 9, 12, 13, 19, 48, 58, 120, 131, 132, 158]],
  ['design, thiết kế, figma, canvas, creative, sáng tạo, art, nghệ thuật, studio', [7, 17, 38, 45, 71, 95, 135, 161, 165]],
  ['du lịch, travel, bay, flight, train, tàu, trip, hotel, khách sạn, map, bản đồ, city, thành phố, phố, street, địa điểm, tuyến, route', [24, 51, 64, 88, 117, 126, 127, 138, 139]],
  ['lịch sử, history, archive, bảo tàng, museum, war, chiến tranh, ký ức, memor, tư liệu, documentary, tài liệu, biography', [25, 26, 28, 62, 63, 85, 105, 128, 166]],
  ['nhạc, music, concert, festival, âm thanh, sound, radio, podcast, dance, nhảy, đĩa', [20, 23, 76, 77, 81, 82, 99, 118, 138, 161]],
  ['trường, school, educat, lớp, giáo dục, course, khóa học, trẻ em, kids, child, sách, book, học sinh, student', [34, 85, 90, 93, 100, 116, 128, 152, 169]],
  ['nhà cửa, home, house, nội thất, interior, furniture, kiến trúc, architect, xây dựng, construction', [32, 51, 90, 103, 151, 155, 160]],
  ['thời trang, fashion, vải, textile, áo, clothes, mỹ phẩm, beauty, nước hoa, perfume, trang sức, jewel', [16, 49, 50, 55, 66, 76, 95, 113, 137, 140, 148, 153]],
  ['thiên nhiên, nature, rừng, forest, cây, plant, biển, sea, river, sông, nước nổi, mưa, rain, nông dân, farm, khí hậu, climate, môi trường, thời tiết, weather', [36, 37, 64, 74, 93, 107, 126, 136, 155]],
  ['đêm, night, trinh thám, crime, thriller, bí ẩn, mystery, điều tra, lừa đảo, fraud, horror, kinh dị', [27, 56, 62, 63, 121, 123, 130, 138, 166]],
  ['thể thao, sport, chạy, running, football, bóng đá, gym, game, trò chơi, esport, race, đua', [20, 23, 70, 72, 91, 92, 118, 129, 165]],
  ['phần cứng, hardware, device, thiết bị, máy móc, machine, điện thoại, phone, xe hơi, car, robot, engine, động cơ', [4, 32, 49, 50, 90, 123, 129, 140, 144, 146, 158]],
  ['lịch, calendar, đặt lịch, booking, đặt chỗ, thời gian, sự kiện, event, hội nghị, conference, vé, ticket', [33, 69, 88, 117, 118, 136, 170]],
  ['chat, tin nhắn, messag, cộng đồng, community, mạng xã hội, social, bạn bè, email, hỗ trợ, support', [7, 9, 18, 35, 95, 134]],
].map(([w, l]) => [w.split(', '), l]);
// how many of the subject's words each look answers; short words must match whole, longer English ones by their beginning
export function about(text) {
  const hit = {}, t = ` ${String(text).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
  for (const [words, looks] of TOPICS) { const n = words.filter(w => t.includes(` ${w} `) || w.length > 3 && /^[a-z]+$/.test(w) && t.includes(` ${w}`)).length; if (n) for (const l of looks) hit[l] = (hit[l] || 0) + Math.min(2, n); }
  return hit;
}
