// Nảy nhẹ phần tử vừa chạm (dùng cho ô số liệu, thẻ, nút trang trí).
export const bump = (e: Event) => (e.currentTarget as HTMLElement).animate(
  [{ transform: 'scale(1)' }, { transform: 'scale(1.08) rotate(-2deg)' }, { transform: 'scale(0.97)' }, { transform: 'scale(1)' }],
  { duration: 420, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
)
