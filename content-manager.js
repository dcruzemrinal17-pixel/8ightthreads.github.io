/* Deprecated and intentionally inert.
   The previous version injected products from localStorage with
   unsanitised innerHTML and only ever affected the browser that
   opened the old admin page. Product data now lives in script.js.
   This file is kept as a no-op so any cached page that still
   requests it does not error. */
