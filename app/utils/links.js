// Ngân hàng, cửa hàng, tên miền hư cấu dùng chung cho khuôn tin nhắn (templates.js) và mini game "Gác cổng".
// Tách riêng để mini game chạy trên trình duyệt không kéo theo kho câu hỏi (có đáp án).
export const BANKS = [
  { name: "Ngân hàng ABC", sms: "ABCBank", base: "abcbank", domain: "abcbank.com.vn" },
  { name: "Ngân hàng Sao Việt", sms: "SaoVietBank", base: "saovietbank", domain: "saovietbank.com.vn" },
  { name: "Ngân hàng Hồng Hà", sms: "HongHaBank", base: "honghabank", domain: "honghabank.com.vn" },
];
export const SHOP = { app: "ShopVui", ship: "Giao Nhanh 24h", domain: "shopvui.vn" };
export const tld = (R) => R.pick(["top", "xyz", "cc", "vip", "online", "info"]);

export function fakeDomain(R, b) {
  return R.pick([
    `${b.base}-capnhat.${tld(R)}`,
    `${b.domain}.${R.pick(["xacminh-tk", "hotro-kh", "secure-id"])}.${tld(R)}`,
    `${b.base.replace("n", "m")}.com.vn`,
    `${b.base}.vn-${R.pick(["sinhtrachoc", "eid", "xacthuc"])}.com`,
  ]);
}

/* Danh sách tên miền cho mini game "Chém link" */
export function linkPool(R) {
  const b = R.pick(BANKS);
  return R.chance(0.45)
    ? { text: R.pick([b.domain, SHOP.domain, "dichvucong.gov.vn", "vneid.gov.vn"]), bad: false }
    : { text: R.pick([fakeDomain(R, b), `vneid-capnhat.${tld(R)}`, `shopvui-sale.${tld(R)}`, `dichvucong.gov.vn.${R.pick(["hotro", "nopphat"])}.${tld(R)}`]), bad: true };
}
