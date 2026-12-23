// Compares a student's answers with each university's basic entry levels. Nothing is sent anywhere.
(() => {
  const form = document.getElementById("fit"), box = document.getElementById("fit-result");
  const data = JSON.parse(document.getElementById("fit-data").textContent);
  const NEEDS = { bachelor: [1, "a high school diploma"], master: [2, "a bachelor's degree"], phd: [3, "a master's degree"] };
  const GROUPS = [
    ["good", "These look like a fit", "You meet the basic entry levels we checked."],
    ["maybe", "Possible, with something to sort out", "Each one shows what to work on or confirm."],
    ["no", "Not a fit right now", "Each one shows the reason."],
  ];
  const el = (tag, text, name) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (name) node.className = name;
    return node;
  };
  const link = (text, href, name) => { const a = el("a", text, name); a.href = href; return a; };
  const yuan = (n) => `${n.toLocaleString("en")} yuan`;
  const either = (list) => [...new Set(list)].join(", or ");

  function judge(level, me) {
    if (!level) return ["no", ["It is not in our list for this level."], []];
    const stop = [], fix = [];
    if (level.max && me.age > level.max) stop.push(`The usual age limit is ${level.max}.`);
    if (level.min && me.age < level.min) stop.push(`You need to be at least ${level.min}.`);
    const need = NEEDS[me.degree];
    if (need && me.done < need[0]) stop.push(`You need ${need[1]} first.`);
    if (stop.length) return ["no", stop, []];
    if (me.degree === "language" && me.done < 1) fix.push("Some language courses ask for a high school diploma. We need to confirm this one.");

    if (!level.majors.length) {
      fix.push("We need to confirm which majors are open.");
      if (level.ielts && me.english < level.ielts && me.chinese < (level.hsk || 4)) fix.push(`You need IELTS ${level.ielts.toFixed(1)} or similar for majors in English, or HSK ${level.hsk || 4} for majors in Chinese.`);
      if (me.budget && level.from > me.budget) fix.push(`Tuition starts at ${yuan(level.from)} a year, above your budget.`);
      return ["maybe", fix, []];
    }

    // A language course has one subject, so the subject answer does not apply to it.
    const language = me.degree === "language";
    const inField = level.majors.filter(([, field]) => language || !me.field || field === me.field);
    if (!inField.length) return ["no", ["It has no major in this subject area at this level."], []];
    const missing = [];
    const speaks = inField.filter(([, , taught, , , own]) => {
      if (language) return true;
      const hsk = own ?? level.hsk ?? 4, ielts = level.ielts || 5;
      const english = taught !== "zh" && me.english >= ielts, chinese = taught !== "en" && me.chinese >= hsk;
      if (!english && taught !== "zh") missing.push(level.ielts ? `IELTS ${ielts.toFixed(1)} or similar` : "an English certificate");
      if (!chinese && taught !== "en") missing.push(hsk < 4 ? "one semester of Chinese" : `HSK ${hsk}`);
      return english || chinese;
    });
    if (!speaks.length) return ["maybe", [`For this subject you need ${either(missing)}.`], inField];
    const yearly = speaks.filter(([, , , price]) => !me.budget || !price || price <= me.budget);
    if (!yearly.length) {
      const low = Math.min(...speaks.map((m) => m[3]));
      return ["maybe", [`Tuition starts at ${yuan(low)}, above your budget. Ask us about scholarships.`], speaks];
    }
    return [fix.length ? "maybe" : "good", fix, yearly];
  }

  function card(uni, reasons, majors) {
    const item = el("li"), title = el("h3");
    title.append(link(uni.name, uni.url));
    item.append(title);
    for (const reason of reasons) item.append(el("p", reason));
    if (majors.length) {
      const list = el("ul");
      for (const [name, , , , price] of majors.slice(0, 4)) list.append(el("li", `${name}: ${price}`));
      item.append(list);
      if (majors.length > 4) item.append(link(`See all majors at ${uni.name}`, uni.url));
    }
    return item;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const answers = Object.fromEntries(new FormData(form));
    const me = { ...answers };
    for (const key of ["age", "done", "english", "chinese", "budget"]) me[key] = Number(answers[key] || 0);
    const found = { good: [], maybe: [], no: [] };
    for (const uni of data) {
      if (me.place && uni.place !== me.place) continue;
      const [group, reasons, majors] = judge(uni.levels[me.degree], me);
      found[group].push(card(uni, reasons, majors));
    }
    box.replaceChildren();
    const count = found.good.length;
    box.append(el("h2", count ? `${count} ${count === 1 ? "university fits" : "universities fit"} your answers` : "No university is a full match yet"));
    if (me.degree === "bachelor") {
      const note = el("p", "Most bachelor's applicants also need the CSCA test. ");
      note.append(link("Read what it is", box.dataset.csca));
      box.append(note);
    }
    for (const [key, heading, text] of GROUPS) {
      if (!found[key].length) continue;
      const part = el("section", "", `fit-group ${key}`), list = el("ul", "", "fit-list");
      list.append(...found[key]);
      part.append(el("h3", heading), el("p", text), list);
      box.append(part);
    }
    const next = el("div", "", "notice");
    next.append(el("p", "Next step: let us check your grades and documents. It is free, and we tell you honestly if a route will not work."));
    const query = new URLSearchParams({ level: { language: "unsure" }[me.degree] || me.degree });
    if (me.field && me.degree !== "language") query.set("subject", form.elements.field.selectedOptions[0].textContent);
    if (me.budget) query.set("budget", `${yuan(me.budget)} a year for tuition`);
    next.append(link("Get a free profile check", `${box.dataset.contact}?${query}`, "btn"));
    box.append(next);
    box.focus({ preventScroll: true });
    box.scrollIntoView({ block: "start" });
  });
})();
