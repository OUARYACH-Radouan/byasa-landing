/* A device gate for the public UI, not an authentication mechanism. */
function isAndroidPhone(device) {
  const ua = device.userAgent || '';
  const hints = device.userAgentData;
  if (/Windows NT|Macintosh|CrOS|iPhone|iPad|iPod/i.test(ua)) return false;
  const android = /Android/i.test(ua) || (hints && hints.platform === 'Android');
  const mobile = hints && typeof hints.mobile === 'boolean' ? hints.mobile : /Mobile/i.test(ua);
  return Boolean(android && mobile);
}
if (typeof module !== 'undefined') module.exports = {isAndroidPhone};
