// The dm fingerprint params are computed by the site's own SDK. This listener
// exposes them to the content script through the shared DOM.
document.addEventListener("biliscope-dmfp", () => {
    const holder = document.getElementById("biliscope-dmfp-holder");
    if (!holder) {
        return;
    }
    try {
        const fp = window.__biliUserFp__;
        holder.textContent = fp ? JSON.stringify(fp.queryUserLog({})) : "";
    } catch (e) {
        holder.textContent = "";
    }
});
