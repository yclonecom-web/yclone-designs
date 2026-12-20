// Sends a form submission to the Google Sheet (via the Apps Script web app).
export const SHEET_URL = 'https://script.google.com/macros/s/AKfycbwcYJo28k1bV6eiZhYVmSVpiB6GX3czhBdvj81vtuiYNiqtYAAGZ48uTXGinGfarFf1NA/exec';
export async function sendToSheet(data) {
  const body = new URLSearchParams({ ...data, page: location.href });
  // no-cors: Apps Script does not send CORS headers, so the reply is opaque. A resolved fetch means it was delivered.
  await fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', body });
}
