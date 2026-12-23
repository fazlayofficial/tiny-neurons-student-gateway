// Used only by the plain copy of the site (see export_site.py): turns a form into a WhatsApp or email message.
(() => {
  const store = (value) => { try { if (value) localStorage.setItem("ref", value); return localStorage.getItem("ref"); } catch { return value; } };
  const ref = store((new URLSearchParams(location.search).get("ref") || "").replace(/[^\w-]/g, "").slice(0, 40));
  const form = document.querySelector("form[data-whatsapp]");
  if (!form) return;
  const { whatsapp, email } = form.dataset;
  form.noValidate = false;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.querySelector("h1").textContent.trim(), lines = [title, ""];
    for (const field of form.querySelectorAll(".field")) {
      const input = field.querySelector("input,select,textarea");
      const value = (input.selectedOptions ? input.selectedOptions[0].textContent : input.value).trim();
      const label = field.querySelector("label").firstChild.textContent.trim();
      if (value) lines.push(`${label}: ${value}`);
    }
    if (ref) lines.push(`Partner code: ${ref}`);
    const text = encodeURIComponent(lines.join("\n"));
    const links = [];
    if (whatsapp) links.push([`https://wa.me/${whatsapp}?text=${text}`, "Send with WhatsApp"]);
    if (email) links.push([`mailto:${email}?subject=${encodeURIComponent(title)}&body=${text}`, "Send with email"]);
    let box = form.querySelector(".send");
    if (!box) { box = document.createElement("div"); box.className = "notice send"; box.setAttribute("role", "status"); form.append(box); }
    box.replaceChildren("Your message is ready. Choose how to send it.");
    for (const [href, name] of links) {
      const a = document.createElement("a");
      a.className = "btn"; a.href = href; a.textContent = name;
      if (href.startsWith("https")) { a.target = "_blank"; a.rel = "noopener"; }
      box.append(document.createElement("br"), a);
    }
    box.scrollIntoView({ block: "nearest" });
    box.querySelector("a").focus();
  });
})();
