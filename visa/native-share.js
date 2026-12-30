// Native-shell share/download fallback for the iOS Capacitor wrapper.
// In the browser, keep the normal <a download> behavior.
(function () {
  "use strict";

  function isNative() {
    return Boolean(
      window.Capacitor &&
      typeof window.Capacitor.isNativePlatform === "function" &&
      window.Capacitor.isNativePlatform(),
    );
  }

  function fallbackDownload(filename, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function saveBlob(filename, blob) {
    if (isNative() && navigator.share && typeof File !== "undefined") {
      const file = new File([blob], filename, { type: blob.type || "application/octet-stream" });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: filename });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
    }
    fallbackDownload(filename, blob);
  }

  window.TWIFAShare = { isNative, saveBlob };
})();
