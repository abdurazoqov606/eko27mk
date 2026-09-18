/**
 * Circular (cyclic) strukturalarni xatosiz serialize qiluvchi xavfsiz JSON utilitysi
 */

export function safeJsonStringify(value: any, replacer?: any, space?: any): string {
  const seen = new WeakSet();
  try {
    return JSON.stringify(
      value,
      (key, val) => {
        if (typeof val === 'object' && val !== null) {
          if (seen.has(val)) {
            return '[Circular]';
          }
          seen.add(val);
        }
        if (val instanceof Error) {
          return {
            name: val.name,
            message: val.message,
            stack: val.stack,
          };
        }
        if (typeof replacer === 'function') {
          return replacer(key, val);
        }
        return val;
      },
      space
    );
  } catch (err) {
    try {
      return String(value);
    } catch {
      return '[Unserializable]';
    }
  }
}

/**
 * Brauzerda TypeError: JSON.stringify cannot serialize cyclic structures xatoligini
 * butunlay yo'q qilish uchun global JSON.stringify patchini o'rnatish
 */
export function setupSafeJsonStringify() {
  if (typeof window === 'undefined' || !window.JSON) return;

  const nativeStringify = window.JSON.stringify;
  // Allaqachon patch qilingan bo'lsa qaytamiz
  if ((nativeStringify as any).__isSafePatched) return;

  const safeWrapper = function (value: any, replacer?: any, space?: any) {
    try {
      return nativeStringify.call(window.JSON, value, replacer, space);
    } catch (err: any) {
      if (
        err &&
        typeof err.message === 'string' &&
        (err.message.includes('cyclic') || err.message.includes('circular'))
      ) {
        return safeJsonStringify(value, replacer, space);
      }
      throw err;
    }
  };

  (safeWrapper as any).__isSafePatched = true;
  window.JSON.stringify = safeWrapper;
}
