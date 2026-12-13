// Copy only what is currently visible in this modal. Report success after the browser accepts the write.
export async function copyVisible(id: string, confirmation: string) {
  const field = document.getElementById(id);
  if (!field) return;
  let status = field.parentElement?.querySelector<HTMLElement>("[data-copy-status]");
  if (!status) {
    status = document.createElement("p");
    status.setAttribute("role","status");
    status.setAttribute("data-copy-status","");
    status.className = "text-xs text-muted-foreground";
    field.after(status);
  }
  const text = field instanceof HTMLTextAreaElement ? field.value : field.textContent ?? "";
  if (!text.trim()) {
    status.textContent = "当前没有可复制的内容。";
    return;
  }
  status.textContent = "正在复制…";
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(text);
    status.textContent = confirmation;
  } catch {
    if (!field.isConnected) return;
    if (field instanceof HTMLTextAreaElement) {
      field.focus();
      field.select();
    } else {
      const range = document.createRange();
      range.selectNodeContents(field);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    status.textContent = "浏览器未能写入剪贴板，请手动复制所选文字。";
  }
}
