// bản tiếng Anh của tiêu đề và mô tả khai trong nuxt.config.ts; test/i18n.test.ts so với en.json
export const HEAD_EN: Record<string, string> = {
  'CyberSafe: luyện mắt nhìn ra lừa đảo': 'CyberSafe: train your eye to spot scams',
  'Trò chơi luyện nhận diện lừa đảo trực tuyến cho mọi lứa tuổi.': 'A game that trains people of all ages to recognize online scams.',
}
export function headEn(html: string) {
  let out = html.replace(/^\s*lang="vi"/, m => m.replace('vi', 'en'))
  for (const [vi, en] of Object.entries(HEAD_EN)) out = out.replaceAll(vi, en)
  return out
}
