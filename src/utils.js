export function uniid() {
  let random = parseFloat(Math.random() * 0.999999);
  return random.toString(36).substring(2, 12);
}
