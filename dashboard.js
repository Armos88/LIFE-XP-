(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    day = () => LXPClock.day(),
    dateOf = (t) => {
      const v = t.eventStart || "";
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
      const d = new Date(v);
      return Number.isFinite(+d)
        ? [
            d.getFullYear(),
            String(d.getMonth() + 1).padStart(2, "0"),
            String(d.getDate()).padStart(2, "0"),
          ].join("-")
        : "";
    },
    shift = (date, n) => {
      const d = new Date(date + "T12:00:00");
      d.setDate(d.getDate() + n);
      return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0"),
      ].join("-");
    },
    fmt = (d) =>
      new Date(d + "T12:00:00").toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        weekday: "short",
      }),
    templates = {
      christmas: {
        name: "Christmas",
        icon: "🎄",
        category: "Social",
        steps: [
          ["Make a gift list and set a spending budget", -35, -21, 1],
          ["Finish Christmas gift shopping or homemade gifts", -28, -7, 3],
          ["Wrap gifts and prepare cards", -14, -2, 2],
          ["Confirm holiday plans with loved ones", -21, -3, 2],
          ["Prepare food, travel or hosting arrangements", -14, -1, 2, true],
          ["Enjoy Christmas or connect with loved ones", 0, 0, 2],
          ["Donate, volunteer or do a kind deed", -28, 0, 1, true],
          ["Put away decorations and tidy up", 1, 14, 1, true],
        ],
      },
      newyear: {
        name: "New Year",
        icon: "🎆",
        category: "Personal",
        steps: [
          ["Reflect on the past year", -14, -1, 2],
          ["Choose achievable goals for the new year", -7, 0, 2],
          ["Celebrate or take time for yourself", 0, 0, 1],
          ["Set up your first goal milestones", 1, 7, 2, true],
        ],
      },
      thanksgiving: {
        name: "Thanksgiving",
        icon: "🍂",
        category: "Social",
        steps: [
          ["Confirm gathering plans", -14, -3, 1],
          ["Plan food or something to contribute", -7, -1, 2],
          ["Enjoy the day or express gratitude", 0, 0, 2],
          ["Help with cleanup or thank the host", 0, 2, 1, true],
        ],
      },
      halloween: {
        name: "Halloween",
        icon: "🎃",
        category: "Social",
        steps: [
          ["Decide on Halloween plans", -21, -7, 1],
          ["Prepare costume, treats or decorations if needed", -14, -1, 2],
          ["Enjoy your Halloween plans", 0, 0, 2],
          ["Put away decorations", 1, 7, 1, true],
        ],
      },
      valentine: {
        name: "Valentine's Day",
        icon: "💝",
        category: "Social",
        steps: [
          ["Plan a thoughtful gesture or self-care activity", -14, -3, 1],
          ["Prepare a card, gift or shared experience", -7, -1, 2],
          ["Enjoy the day or express appreciation", 0, 0, 2],
        ],
      },
      birthday: {
        name: "Birthday",
        icon: "🎂",
        category: "Social",
        steps: [
          [
            "Choose and buy a present (or prepare a thoughtful gesture)",
            -3,
            0,
            2,
          ],
          ["Wish them happy birthday", 0, 0, 2],
          ["Check in ahead of time about their plans", -7, -1, 1, true],
        ],
      },
      anniversary: {
        name: "Anniversary",
        icon: "💗",
        category: "Social",
        steps: [
          ["Plan a meaningful gesture", -7, -1, 2],
          ["Celebrate or acknowledge the occasion", 0, 0, 2],
          ["Arrange time together in advance", -7, -1, 1, true],
        ],
      },
      interview: {
        name: "Job interview",
        icon: "💼",
        category: "Career",
        steps: [
          [
            "Research the employer and role",
            -3,
            -1,
            2,
            false,
            "",
            "Applications",
          ],
          [
            "Prepare examples and questions",
            -2,
            -1,
            2,
            false,
            "",
            "Interview notes",
          ],
          ["Attend the interview", 0, 0, 3],
          ["Send a thank-you or follow-up", 1, 2, 1, true],
        ],
      },
      appointment: {
        name: "Appointment",
        icon: "📅",
        category: "Wellness",
        steps: [
          ["Confirm time, location and any instructions", -2, -1, 1],
          ["Prepare questions or documents", -1, 0, 1],
          ["Attend the appointment", 0, 0, 2],
          ["Record any follow-up actions", 0, 2, 1, true],
        ],
      },
      travel: {
        name: "Travel",
        icon: "🧳",
        category: "Travel",
        steps: [
          ["Choose travel dates", -90, -60, 1],
          ["Set a travel budget", -90, -45, 2],
          ["Check passport validity and entry requirements", -90, -30, 2],
          ["Book transportation", -60, -21, 2],
          ["Reserve accommodations", -60, -14, 2],
          ["Arrange travel insurance", -45, -7, 1],
          [
            "Research activities and attractions",
            -30,
            -7,
            2,
            false,
            "",
            "Itinerary",
          ],
          ["Plan local transportation", -21, -3, 1],
          ["Organize travel documents", -14, -1, 1],
          ["Prepare spending money and payment methods", -14, -2, 1],
          ["Arrange mobile connectivity", -7, -1, 1],
          ["Create a packing list", -14, -3, 1, false, "", "Packing list"],
          ["Prepare luggage", -3, -1, 2, false, "", "Packing list"],
          ["Arrange transportation to the airport", -7, -1, 1],
          ["Check in with the airline when available", -1, 0, 1],
          ["Depart for the destination", 0, 0, 2],
          ["Arrive at accommodations", 0, 0, 1],
          [
            "Complete planned activities",
            0,
            0,
            2,
            false,
            "during",
            "Itinerary",
          ],
          ["Confirm return transportation", -1, 0, 1, false, "return"],
          ["Return home", 0, 0, 2, false, "return"],
          ["Review travel expenses", 1, 7, 2, false, "return", "Expenses"],
          ["Unpack and organize belongings", 1, 3, 1, false, "return"],
        ],
      },
      education: {
        name: "Education",
        category: "Personal",
        steps: [
          ["Set study goals", -28, -14, 1, false, "", "Study goals"],
          ["Review notes and practice", -14, -1, 2],
          ["Complete the assessment", 0, 0, 3],
          ["Review feedback", 1, 14, 1, true],
        ],
      },
      moving: {
        name: "Moving",
        category: "Home",
        steps: [
          ["Arrange transport and helpers", -42, -7, 2],
          ["Update address and utilities", -21, -1, 2],
          ["Pack and label boxes", -14, -1, 3, false, "", "Packing list"],
          ["Move belongings", 0, 0, 3],
          ["Clean and unpack", 1, 14, 2, false, "", "Cleaning checklist"],
        ],
      },
      wedding: {
        name: "Wedding",
        category: "Social",
        steps: [
          ["Confirm attendance and venue", -90, -30, 1],
          ["Arrange travel and clothing", -60, -7, 2],
          ["Prepare a gift or toast", -14, -1, 1, true],
          ["Celebrate the wedding", 0, 0, 2],
          ["Send thank-you notes", 1, 14, 1, true],
        ],
      },
      deadline: {
        name: "Deadline",
        icon: "📚",
        category: "Personal",
        steps: [
          ["Break the work into manageable steps", -7, -3, 1],
          ["Finish and review the work", -2, -1, 2],
          ["Submit or deliver on time", 0, 0, 3],
          ["Finish ahead of schedule", -2, -1, 1, true],
        ],
      },
      meeting: {
        name: "Meeting",
        icon: "🤝",
        category: "Career",
        steps: [
          ["Review the agenda and prepare notes", -2, -1, 1],
          ["Attend or join the meeting", 0, 0, 2],
          ["Record action items", 0, 1, 1, true],
        ],
      },
      social: {
        name: "Social event",
        icon: "🎉",
        category: "Social",
        steps: [
          ["Confirm plans and RSVP", -5, -1, 1],
          ["Arrange transport or anything to bring", -2, -1, 1],
          ["Attend or participate", 0, 0, 2],
          ["Check in with the host afterwards", 1, 2, 1, true],
        ],
      },
      bill: {
        name: "Bill or payment",
        icon: "💳",
        category: "Home",
        steps: [
          ["Review amount and due date", -5, -1, 1],
          ["Make or confirm payment", -2, 0, 2],
          ["File the receipt or confirmation", 0, 2, 1, true],
        ],
      },
      general: {
        name: "General event",
        icon: "📌",
        category: "Personal",
        steps: [
          ["Review the details and confirm your plan", -2, -1, 1],
          ["Prepare anything you need", -1, 0, 1],
          ["Complete or attend the event", 0, 0, 2],
          ["Record any follow-up actions", 0, 2, 1, true],
        ],
      },
    };
  function kind(n) {
    n = String(n || "").toLowerCase();
    return /christmas/.test(n)
      ? "christmas"
      : /new year/.test(n)
        ? "newyear"
        : /thanksgiving/.test(n)
          ? "thanksgiving"
          : /halloween/.test(n)
            ? "halloween"
            : /valentine/.test(n)
              ? "valentine"
              : /birthday|b-day|bday/.test(n)
                ? "birthday"
                : /anniversary/.test(n)
                  ? "anniversary"
                  : /interview/.test(n)
                    ? "interview"
                    : /doctor|dentist|appointment|checkup|check.up|therapy/.test(
                          n,
                        )
                      ? "appointment"
                      : /flight|travel|vacation|trip|train ticket/.test(n)
                        ? "travel"
                        : /wedding/.test(n)
                          ? "wedding"
                          : /moving|move house/.test(n)
                            ? "moving"
                            : /exam|study|course|assignment/.test(n)
                              ? "education"
                              : /deadline|submission|due date/.test(n)
                                ? "deadline"
                                : /meeting|conference|call with/.test(n)
                                  ? "meeting"
                                  : /party|dinner|barbecue|rsvp|celebration/.test(
                                        n,
                                      )
                                    ? "social"
                                    : /bill|payment|rent due|invoice/.test(n)
                                      ? "bill"
                                      : "general";
  }
  function makePlan(k) {
    const t = templates[k] || templates.general;
    return {
      kind: k,
      createdAt: Date.now(),
      steps: t.steps.map(([name, from, to, diff, bonus, anchor, tool], i) => ({
        anchor,
        tool,
        id: i,
        name,
        from,
        to,
        diff,
        bonus: !!bonus,
        done: "",
      })),
    };
  }
  function holidayDates(year) {
    const oct = new Date(year, 9, 1, 12);
    const monday = 1 + ((8 - oct.getDay()) % 7) + 7;
    return [
      ["christmas", year + "-12-25", 42],
      ["newyear", year + "-01-01", 14],
      ["thanksgiving", year + "-10-" + String(monday).padStart(2, "0"), 14],
      ["halloween", year + "-10-31", 21],
      ["valentine", year + "-02-14", 14],
    ];
  }
  function holidayPrepare() {
    const state = LXP.state,
      today = day(),
      year = LXPClock.date().getFullYear();
    state.holidayPrefs ??= {
      enabled: true,
      types: ["christmas", "newyear", "thanksgiving", "halloween", "valentine"],
      dismissed: [],
    };
    const prefs = state.holidayPrefs;
    if (!prefs.enabled) return;
    for (const y of [year, year + 1])
      for (const [kind, date, lead] of holidayDates(y)) {
        const key = kind + ":" + date;
        if (
          !prefs.types.includes(kind) ||
          prefs.dismissed.includes(key) ||
          today < shift(date, -lead) ||
          today > date
        )
          continue;
        if (
          state.tasks.some(
            (t) =>
              t.holidayKey === key ||
              (dateOf(t) === date &&
                (t.eventPlan?.kind === kind ||
                  kind === window.LXPEventPlans?.detect?.(t.name))),
          )
        )
          continue;
        state.tasks.push({
          id: "holiday-" + key,
          holidayKey: key,
          name: templates[kind].name,
          category: templates[kind].category,
          difficulty: 2,
          frequency: "once",
          done: "",
          eventStart: date,
          eventPlan: makePlan(kind),
        });
      }
  }
  function prepare() {
    holidayPrepare();
    for (const t of LXP.state.tasks) {
      if (t.eventStart && !t.done && !t.eventPlan && dateOf(t))
        t.eventPlan = makePlan(kind(t.name));
      if (t.eventPlan && !t.eventPlan.createdAt)
        t.eventPlan.createdAt = Date.now();
    }
  }
  function target(t, x, end = false) {
    const date = dateOf(t),
      back = t.eventPlan.returnDate || date;
    const base =
      x.anchor === "return" || (end && x.anchor === "during") ? back : date;
    const result = shift(base, end ? x.to : x.from);
    return x.anchor === "return" && result < date ? date : result;
  }
  function listTool(t, key) {
    const box = el("details"),
      p = t.eventPlan;
    box.append(el("summary", key));
    const rows = el("div"),
      name = el("input"),
      cost = el("input");
    name.placeholder = key === "Itinerary" ? "Time and activity" : "Item";
    cost.type = "number";
    cost.min = "0";
    cost.step = "0.01";
    cost.placeholder = "Amount";
    for (const field of [name, cost])
      field.setAttribute("aria-label", key + " " + field.placeholder);
    const expense = key === "Expenses";
    function redraw() {
      rows.replaceChildren();
      const items = p.lists?.[key] || [];
      items.forEach((item, i) => {
        const line = el("div"),
          label = el("label"),
          check = el("input");
        check.type = "checkbox";
        check.checked = item.checked;
        check.onchange = () => {
          item.checked = check.checked;
          LXP.save();
          refreshLists();
        };
        label.append(
          check,
          document.createTextNode(
            item.name + (expense ? " · " + item.cost.toFixed(2) : ""),
          ),
        );
        line.append(
          label,
          button("Remove", () => {
            items.splice(i, 1);
            LXP.save();
            refreshLists();
          }),
        );
        rows.append(line);
      });
      if (expense)
        rows.append(
          el(
            "strong",
            "Total " + items.reduce((n, x) => n + x.cost, 0).toFixed(2),
          ),
        );
    }
    box.ontoggle = redraw;
    // The dashboard and Missions can show the same list simultaneously.
    box.addEventListener("listchange", redraw);
    function refreshLists() {
      document
        .querySelectorAll(".event-card details[open]")
        .forEach((node) => node.dispatchEvent(new Event("listchange")));
    }
    box.append(rows, name);
    if (expense) box.append(cost);
    box.append(
      button("Add item", () => {
        if (!name.value.trim()) return name.focus();
        if (expense && (!cost.value || !cost.reportValidity()))
          return cost.focus();
        p.lists ??= {};
        (p.lists[key] ??= []).push({
          name: name.value.trim(),
          cost: +cost.value,
          checked: false,
        });
        name.value = cost.value = "";
        name.focus();
        LXP.save();
        refreshLists();
      }),
    );
    return box;
  }
  function speedBonus(t, step, now = LXPClock.now()) {
    if (!featureOn("earlyXP")) return 0;
    const start = target(t, step),
      end = target(t, step, true);
    const eligible =
      !step.anchor && step.from < 0 && !t.holidayKey
        ? t.eventPlan.createdAt
        : Math.max(
            t.eventPlan.createdAt,
            new Date(start + "T00:00:00").getTime(),
          );
    if (now < eligible || day() > end) return 0;
    const hours = Math.max(0, now - eligible) / 3600000;
    const rate = hours <= 2 ? 0.5 : hours <= 24 ? 0.25 : hours <= 72 ? 0.1 : 0;
    return Math.round(([0, 25, 50, 100][step.diff] || 25) * rate);
  }
  function el(tag, txt, cls) {
    const n = document.createElement(tag);
    if (txt !== undefined) n.textContent = txt;
    if (cls) n.className = cls;
    return n;
  }
  function go(tab) {
    document.querySelector('[data-tab="' + tab + '"]')?.click();
  }
  function button(name, fn, cls = "") {
    const b = el("button", name, cls);
    b.type = "button";
    b.onclick = fn;
    return b;
  }
  function eventList() {
    const prefs = LXP.state.holidayPrefs;
    return LXP.state.tasks
      .filter(
        (t) =>
          t.eventPlan &&
          dateOf(t) &&
          (!t.holidayKey ||
            (prefs.enabled && prefs.types.includes(t.eventPlan.kind))),
      )
      .sort((a, b) => dateOf(a).localeCompare(dateOf(b)));
  }
  function featureOn(k) {
    return LXP.state.featurePrefs?.[k] !== false;
  }
  function stepVisible(p, x) {
    if (x.done) return true;
    if (x.bonus && !featureOn("bonusObjectives")) return false;
    if (
      p.kind === "christmas" &&
      [0, 1, 2].includes(x.id) &&
      !featureOn("giftObjectives")
    )
      return false;
    return true;
  }
  function required(p) {
    return p.steps.filter((x) => !x.bonus && stepVisible(p, x));
  }
  const seasonalArt = {
    christmas: {
      title: "Holiday season",
      tag: "Make the season count",
      colors: ["#102e31", "#a32e54", "#ffd18a"],
      decor: "christmas",
    },
    newyear: {
      title: "New year, new chapter",
      tag: "A fresh start",
      colors: ["#221b45", "#6c367e", "#f9d38a"],
      decor: "newyear",
    },
    thanksgiving: {
      title: "Season of gratitude",
      tag: "Make time for what matters",
      colors: ["#382339", "#a95739", "#ffd196"],
      decor: "thanksgiving",
    },
    halloween: {
      title: "Spooky season",
      tag: "A little mischief",
      colors: ["#1a183c", "#692b73", "#ffae65"],
      decor: "halloween",
    },
    valentine: {
      title: "Season of love",
      tag: "Make someone smile",
      colors: ["#402039", "#b34470", "#ffbdcf"],
      decor: "valentine",
    },
  };
  function holidayBanner(kind, date) {
    const a = seasonalArt[kind];
    if (!a) return null;
    const b = el("div", undefined, "holiday-art");
    b.style.setProperty("--season-bg", a.colors[0]);
    b.style.setProperty("--season-mid", a.colors[1]);
    b.style.setProperty("--season-gold", a.colors[2]);
    const symbols = {
      christmas:
        '<g stroke="#f6d69d" stroke-width="2" fill="none"><path d="M0 9Q90 45 180 9T360 9"/><path d="M0 18Q90 54 180 18T360 18" stroke="#377d65" stroke-width="5"/></g><g fill="#ffd18a"><circle cx="35" cy="27" r="3"/><circle cx="80" cy="34" r="4"/><circle cx="125" cy="28" r="3"/><circle cx="215" cy="27" r="4"/><circle cx="260" cy="34" r="3"/><circle cx="305" cy="27" r="4"/></g><g transform="translate(287 22)" stroke="#172c32" stroke-width="2" stroke-linejoin="round"><path fill="#338b70" d="M28 1 5 36H17L0 60H17L-7 86H63L40 60H56L39 36H51Z"/><path fill="#b68452" d="M24 86H34V100H24Z"/><path fill="#ffd18a" stroke="none" d="m28 -8 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"/><g fill="#f582a4"><circle cx="20" cy="40" r="4"/><circle cx="40" cy="58" r="4"/><circle cx="15" cy="73" r="4"/></g><g fill="#ffe19d"><circle cx="32" cy="27" r="3"/><circle cx="31" cy="74" r="3"/></g><path fill="#d35e83" d="M-16 83H7V101H-16Z"/><path fill="#f9c17d" d="M-8 83H-2V101H-8Z"/><path fill="#c8b0ef" d="M45 89H69V105H45Z"/><path fill="#f9c17d" d="M54 89H60V105H54Z"/></g>',
      newyear:
        '<g stroke="#f9d38a" stroke-width="2" stroke-linecap="round"><path d="M292 42v-24m0 48v24m-24-48h-24m72 0h24m-65-17-17-17m51 51 17 17m-51-17-17 17m51-51 17-17"/><path d="M343 85v-15m0 30v15m-15-30h-15m30 0h15"/></g><g fill="#f8a3cb"><circle cx="259" cy="18" r="3"/><circle cx="335" cy="38" r="3"/><circle cx="303" cy="99" r="4"/></g>',
      thanksgiving:
        '<g transform="translate(280 48)" fill="#e4a05a" stroke="#502e32" stroke-width="2"><path d="M0 0Q35-20 40 20Q10 35 0 0Z"/><path d="M18 24Q10 5 0 0" fill="none"/><path d="M42 5Q77-18 74 20Q49 39 42 5Z" fill="#d47248"/><path d="M52 25 74 20" fill="none"/><ellipse cx="32" cy="62" rx="30" ry="21" fill="#f19a55"/><ellipse cx="32" cy="62" rx="13" ry="21" fill="#ffb968"/><path d="M30 41V31H37V41" fill="#87945a"/></g>',
      halloween:
        '<g transform="translate(273 42)" stroke="#30203e" stroke-width="2"><ellipse cx="35" cy="42" rx="34" ry="29" fill="#f59c50"/><ellipse cx="35" cy="42" rx="15" ry="29" fill="#ffb96b"/><path fill="#81a56b" d="M31 14 27 0 39 2 42 14Z"/><path fill="#30203e" d="m13 35 10-10 6 12zm28 2 6-12 11 10zM16 48l11 5 8-5 8 5 12-5-5 12H20Z"/></g><path fill="#160f28" d="M258 20q8-9 16 0l7-9 7 9q8-9 16 0-12-1-23 9-11-10-23-9Z"/>',
      valentine:
        '<g fill="#ff9fba" stroke="#fbd1d9" stroke-width="1.5"><path d="M310 100 272 63C250 39 282 17 310 43 338 17 370 39 348 63Z"/><path d="M267 28 254 16C247 7 259 0 267 9 275 0 287 7 280 16Z" opacity=".8"/></g>',
    };
    const svg =
      '<svg viewBox="0 0 360 125" preserveAspectRatio="xMaxYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="#fff" opacity=".23"><circle cx="230" cy="18" r="2"/><circle cx="250" cy="58" r="2"/><circle cx="350" cy="15" r="2"/><circle cx="235" cy="100" r="3"/><circle cx="278" cy="114" r="2"/><circle cx="354" cy="110" r="3"/></g>' +
      symbols[kind] +
      "</svg>";
    b.innerHTML = svg;
    const copy = el("div", undefined, "holiday-art-copy");
    copy.append(
      el("small", "SEASONAL EVENT"),
      el("strong", a.title),
      el("span", a.tag),
    );
    b.append(copy);
    return b;
  }
  function giftSubset(t, step) {
    const mode = step.id === 0 ? "plan" : step.id === 1 ? "shop" : "wrap";
    const p = t.eventPlan;
    p.gifts ??= { budget: null, items: [], currency: "CAD" };
    const g = p.gifts;
    const money = (n) =>
      new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: g.currency,
      }).format(n / 100);
    const purchased = (i) => ["bought", "wrapped", "given"].includes(i.status);
    const wrapped = (i) => ["wrapped", "given"].includes(i.status);
    const details = el("details", undefined, "gift-subset");
    details.dataset.giftSubset = t.id + ":" + step.id;
    const summary = el("summary");
    details.append(summary);
    const body = el("div", undefined, "gift-body");
    details.append(body);
    const btn = (name, fn) => button(name, fn);
    function field(label, type, value, onchange) {
      const l = el("label", label),
        i = el("input");
      i.type = type;
      i.value = value;
      i.setAttribute("aria-label", label);
      if (type === "number") {
        i.min = "0";
        i.max = "1000000";
        i.step = ".01";
      } else i.maxLength = 120;
      i.onchange = () => {
        onchange(i.value);
        LXP.save();
        refresh();
      };
      l.append(i);
      return l;
    }
    function refresh() {
      const planned = g.items.reduce((n, i) => n + (i.estimate || 0), 0),
        spent = g.items.reduce((n, i) => n + (i.actual || 0), 0),
        count = g.items.filter(mode === "wrap" ? wrapped : purchased).length;
      summary.textContent =
        mode === "plan"
          ? "🎁 Gift list & budget · " + g.items.length + " gifts"
          : mode === "shop"
            ? "🛍 Shopping checklist · " + count + "/" + g.items.length
            : "🎀 Wrapping checklist · " + count + "/" + g.items.length;
      body.replaceChildren();
      const metrics = el("div", undefined, "gift-metrics");
      for (const [name, value] of [
        ["Budget", g.budget === null ? "Not set" : money(g.budget)],
        ["Planned", money(planned)],
        ["Spent", money(spent)],
        ["Remaining", g.budget === null ? "—" : money(g.budget - spent)],
      ]) {
        const b = el("div");
        b.append(el("small", name), el("strong", value));
        metrics.append(b);
      }
      body.append(metrics);
      if (g.budget !== null && (planned > g.budget || spent > g.budget))
        body.append(
          el(
            "p",
            "Over budget " +
              (spent > g.budget
                ? "in actual spending"
                : "in planned spending") +
              ".",
            "gift-warning",
          ),
        );
      if (mode === "plan") {
        const fields = el("div", undefined, "gift-fields");
        fields.append(
          field(
            "Total budget",
            "number",
            g.budget === null ? "" : g.budget / 100,
            (v) =>
              (g.budget =
                v === ""
                  ? null
                  : Math.round(Math.max(0, Number(v) || 0) * 100)),
          ),
        );
        const l = el("label", "Currency"),
          select = el("select");
        for (const c of [
          "CAD",
          "USD",
          "EUR",
          "GBP",
          "AUD",
          "PHP",
          "INR",
          "JPY",
          "MXN",
        ])
          select.add(new Option(c, c));
        select.value = g.currency;
        select.onchange = () => {
          if (
            g.items.length &&
            !confirm(
              "Change currency label? Existing amounts will not be converted.",
            )
          ) {
            select.value = g.currency;
            return;
          }
          g.currency = select.value;
          LXP.save();
          refresh();
        };
        l.append(select);
        fields.append(l);
        body.append(fields);
      }
      for (const i of g.items) {
        const row = el("div", undefined, "gift-entry");
        row.append(
          el("strong", i.person),
          el("p", i.idea || "Gift idea not set", "muted"),
        );
        const fields = el("div", undefined, "gift-fields");
        if (mode === "plan") {
          fields.append(
            field(
              "Recipient",
              "text",
              i.person,
              (v) => (i.person = v.trim() || i.person),
            ),
            field("Gift idea", "text", i.idea, (v) => (i.idea = v.trim())),
            field(
              "Estimated cost",
              "number",
              i.estimate / 100,
              (v) =>
                (i.estimate = Math.round(Math.max(0, Number(v) || 0) * 100)),
            ),
          );
        } else {
          fields.append(
            field(
              "Actual cost",
              "number",
              i.actual === null ? "" : i.actual / 100,
              (v) =>
                (i.actual =
                  v === ""
                    ? null
                    : Math.round(Math.max(0, Number(v) || 0) * 100)),
            ),
          );
        }
        const l = el("label", "Status"),
          sel = el("select");
        for (const [value, label] of [
          ["idea", "Idea"],
          ["planned", "Planned"],
          ["bought", "Purchased / made"],
          ["wrapped", "Wrapped / ready"],
          ["given", "Given"],
        ])
          sel.add(new Option(label, value));
        sel.value = i.status;
        sel.onchange = () => {
          i.status = sel.value;
          LXP.save();
          refresh();
        };
        l.append(sel);
        fields.append(l);
        row.append(fields);
        if (mode === "plan")
          row.append(
            btn("Remove gift", () => {
              if (confirm("Remove this gift from all three checklists?")) {
                g.items = g.items.filter((x) => x !== i);
                LXP.save();
                refresh();
              }
            }),
          );
        body.append(row);
      }
      if (!g.items.length)
        body.append(
          el(
            "p",
            "No gifts yet. Add recipients in the gift list objective.",
            "muted",
          ),
        );
      if (mode === "plan") {
        const f = el("form", undefined, "gift-fields");
        const person = el("input"),
          idea = el("input"),
          estimate = el("input"),
          add = el("button", "Add gift", "primary");
        person.placeholder = "Recipient";
        person.required = true;
        person.maxLength = 80;
        idea.placeholder = "Gift idea (optional)";
        idea.maxLength = 120;
        estimate.type = "number";
        estimate.min = "0";
        estimate.step = ".01";
        estimate.placeholder = "Estimated cost";
        for (const [n, label] of [
          [person, "Recipient"],
          [idea, "Gift idea"],
          [estimate, "Estimated cost"],
        ])
          n.setAttribute("aria-label", label);
        add.type = "submit";
        f.append(person, idea, estimate, add);
        f.onsubmit = (e) => {
          e.preventDefault();
          if (!person.value.trim()) return;
          g.items.push({
            person: person.value.trim(),
            idea: idea.value.trim(),
            estimate: Math.round(
              Math.max(0, Number(estimate.value) || 0) * 100,
            ),
            actual: null,
            status: "planned",
          });
          LXP.save();
          refresh();
        };
        body.append(f);
      }
      const done =
        mode === "plan"
          ? g.budget !== null && g.items.length > 0
          : g.items.length > 0 &&
            g.items.every(mode === "shop" ? purchased : wrapped);
      body.append(
        el(
          "p",
          done
            ? "✓ Checklist ready. Mark the parent objective complete to claim XP."
            : "Progress is saved automatically. Complete the parent objective when you're satisfied.",
          "muted",
        ),
      );
    }
    refresh();
    return details;
  }
  const marks = {
    gift: '<rect x="3" y="9" width="18" height="5" rx="1"/><path d="M5 14v7h14v-7M12 9v12M12 9C4 9 4 2 8 3c3 0 4 6 4 6Zm0 0c8 0 8-7 4-6-3 0-4 6-4 6Z"/>',
    cake: '<path d="M3 21h18M5 21V11h14v10M5 15c2 0 2 2 4 2s2-2 3-2 2 2 3 2 2-2 4-2M12 11V6M12 2c-4 4 4 4 0 0Z"/>',
    heart: '<path d="M12 21 3.8 12.8C-2 6.8 6 0 12 7c6-7 14-0.2 8.2 5.8Z"/>',
    briefcase:
      '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12l9 3 9-3M10 14h4v3h-4Z"/>',
    calendar:
      '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 10h18M8 15l3 3 5-5"/>',
    plane: '<path d="m22 2-7 20-4-9-9-4L22 2ZM11 13 22 2M5 18l-3 4"/>',
    book: '<path d="M12 5C9 2 5 2 2 4v16c4-2 7-1 10 1 3-2 6-3 10-1V4c-3-2-7-2-10 1v16M5 8l4 1M15 9l4-1"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4M15 15h3"/>',
    star: '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
    chat: '<path d="M21 11c0 5-4 8-9 8H8l-5 3 1-6C-1 8 5 3 12 3c5 0 9 3 9 8Z"/><path d="M7 11h10M7 14h6"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/>',
    list: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 13h8M8 18h8"/>',
    tree: '<path d="m12 2-6 7h3l-6 7h6l-2 4h10l-2-4h6l-6-7h3Z M12 20v3"/>',
    spark:
      '<path d="M12 2v20M2 12h20M5 5l14 14M5 19 19 5"/><circle cx="12" cy="12" r="5"/>',
    pumpkin:
      '<ellipse cx="12" cy="13" rx="10" ry="8"/><ellipse cx="12" cy="13" rx="5" ry="8"/><path d="M12 5V2l4 1M6 11l2-2 2 2m4 0 2-2 2 2M7 16h10"/>',
    leaf: '<path d="M21 3C2 1 0 17 12 20 23 17 22 7 21 3ZM4 22 18 7M10 16l-1-6M13 13l6 1"/>',
    bag: '<path d="M4 8h16l2 13H2L4 8Zm4 0V5a4 4 0 0 1 8 0v3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    pin: '<path d="M12 22S3 14 3 9a9 9 0 1 1 18 0c0 5-9 13-9 13Z"/><circle cx="12" cy="9" r="3"/>',
    food: '<path d="M3 13h18a9 9 0 0 1-18 0ZM2 22h20M8 9c-3-3 3-4 0-7M15 9c-3-3 3-4 0-7"/>',
  };
  const tattooKinds = {
    christmas: ["tree", "#9ce4ba"],
    newyear: ["spark", "#d2b5ff"],
    thanksgiving: ["leaf", "#ffc48a"],
    halloween: ["pumpkin", "#ffb278"],
    valentine: ["heart", "#f7a9d1"],
    birthday: ["cake", "#ffd18a"],
    anniversary: ["heart", "#d7b3ff"],
    interview: ["briefcase", "#9dd4ff"],
    appointment: ["calendar", "#7ce9ef"],
    travel: ["plane", "#79e6df"],
    deadline: ["book", "#c8b6ff"],
    meeting: ["briefcase", "#a8d8ff"],
    social: ["chat", "#ffc3a0"],
    bill: ["card", "#93e6c4"],
    general: ["star", "#a5d8ff"],
  };
  function tattoo(icon, cls) {
    const n = el("span", undefined, cls);
    n.setAttribute("aria-hidden", "true");
    n.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">' +
      (marks[icon] || marks.star) +
      "</svg>";
    return n;
  }
  function objectiveTattoo(name, step) {
    const n = name.toLowerCase();
    return /budget|payment|bill|receipt|cost/.test(n)
      ? "card"
      : /shopping|pack|buy/.test(n)
        ? "bag"
        : /gift|present|wrap/.test(n)
          ? "gift"
          : /food|meal|hosting/.test(n)
            ? "food"
            : /wish|thank|check in|connect|appreciation/.test(n)
              ? "chat"
              : /travel|journey|transport|booking/.test(n)
                ? "plane"
                : /location|attend/.test(n)
                  ? "pin"
                  : /research|study|review|document|notes/.test(n)
                    ? "book"
                    : /time|schedule|deadline/.test(n)
                      ? "clock"
                      : /celebrate|enjoy/.test(n)
                        ? "spark"
                        : step.bonus
                          ? "star"
                          : step.from < 0
                            ? "list"
                            : "check";
  }
  function objectiveEditor(root, initial, options = {}) {
    let dirty = false;
    root.oninput = () => (dirty = true);
    root.onclick = (e) => {
      if (e.target.closest("button")) dirty = true;
    };
    let steps = initial.map((x) => ({ ...x }));
    const list = el("div", undefined, "objective-editor-list");
    root.replaceChildren();
    root.append(
      el(
        "p",
        "Edit the suggested objectives, remove what does not apply, or add your own one at a time.",
        "muted",
      ),
      list,
    );
    let serial = 0;
    const freshId = () => {
      let id;
      do {
        id = "custom-" + Date.now() + "-" + serial++;
      } while (steps.some((x) => x.id === id));
      return id;
    };
    function draw() {
      list.replaceChildren();
      steps.forEach((step, i) => {
        const row = el("div", undefined, "objective-edit-row"),
          top = el("div", undefined, "objective-edit-title");
        top.append(el("small", "Objective " + (i + 1), "muted"));
        const input = el("input");
        input.type = "text";
        input.maxLength = 180;
        input.value = step.name;
        input.placeholder = "Describe this objective";
        input.setAttribute("aria-label", "Objective " + (i + 1));
        input.disabled = !!step.done;
        input.oninput = () => {
          step.name = input.value;
        };
        row.append(top, input);
        if (step.done) {
          row.append(el("small", "Completed · preserved", "reward"));
          list.append(row);
          return;
        }
        const controls = el("div", undefined, "objective-edit-controls"),
          phase = el("select"),
          xp = el("select"),
          bonus = el("label"),
          check = el("input");
        phase.setAttribute("aria-label", "Objective timing");
        for (const [v, n] of [
          ["prep", "Before event"],
          ["day", "Event day"],
          ["after", "After event"],
          ...(options.travel
            ? [
                ["during", "During trip"],
                ["confirm", "Before return"],
                ["return", "Return day"],
                ["home", "After return"],
              ]
            : []),
        ])
          phase.add(new Option(n, v));
        phase.value =
          step.anchor === "during"
            ? "during"
            : step.anchor === "return"
              ? step.from < 0
                ? "confirm"
                : step.from > 0
                  ? "home"
                  : "return"
              : step.from < 0
                ? "prep"
                : step.from > 0
                  ? "after"
                  : "day";
        phase.onchange = () => {
          step.anchor =
            phase.value === "during"
              ? "during"
              : ["confirm", "return", "home"].includes(phase.value)
                ? "return"
                : "";
          const timing =
            phase.value === "confirm"
              ? [-1, 0]
              : phase.value === "home"
                ? [1, 7]
                : phase.value === "prep"
                  ? [-7, -1]
                  : phase.value === "after"
                    ? [1, 7]
                    : [0, 0];
          [step.from, step.to] = timing;
        };
        xp.setAttribute("aria-label", "Objective XP");
        for (const [v, n] of [
          [1, "Easy · 25 XP"],
          [2, "Medium · 50 XP"],
          [3, "Hard · 100 XP"],
        ])
          xp.add(new Option(n, v));
        xp.value = step.diff || 2;
        xp.onchange = () => (step.diff = +xp.value);
        check.type = "checkbox";
        check.checked = !!step.bonus;
        check.onchange = () => (step.bonus = check.checked);
        bonus.append(check, document.createTextNode(" Optional"));
        controls.append(phase, xp, bonus);
        row.append(controls);
        const actions = el("div", undefined, "objective-edit-actions");
        const up = button("↑", () => {
          [steps[i - 1], steps[i]] = [steps[i], steps[i - 1]];
          draw();
        });
        up.type = "button";
        up.disabled = i === 0;
        up.setAttribute("aria-label", "Move objective up");
        const down = button("↓", () => {
          [steps[i + 1], steps[i]] = [steps[i], steps[i + 1]];
          draw();
        });
        down.type = "button";
        down.disabled = i === steps.length - 1;
        down.setAttribute("aria-label", "Move objective down");
        const remove = button("Remove", () => {
          steps.splice(i, 1);
          draw();
        });
        remove.type = "button";
        actions.append(up, down, remove);
        row.append(actions);
        list.append(row);
      });
    }
    const add = button("+ Add another objective", () => {
      steps.push({
        id: freshId(),
        name: "",
        from: -7,
        to: -1,
        diff: 2,
        bonus: false,
        done: "",
      });
      draw();
      list
        .querySelector(".objective-edit-row:last-child input[type=text]")
        ?.focus();
    });
    add.type = "button";
    root.append(add);
    draw();
    return {
      get dirty() {
        return dirty;
      },
      getSteps() {
        return steps
          .filter((x) => x.done || x.name.trim())
          .map((x) => ({ ...x, name: x.name.trim() }));
      },
      hasBlank() {
        return steps.some((x) => !x.done && !x.name.trim());
      },
    };
  }
  function editObjectives(t, container) {
    const p = t.eventPlan,
      detail = el("details", undefined, "objective-edit-details");
    detail.append(el("summary", "Customize objectives"));
    const body = el("div");
    let editor;
    detail.ontoggle = () => {
      if (detail.open && !editor)
        editor = objectiveEditor(body, p.steps, {
          travel: p.kind === "travel",
        });
    };
    detail.append(body);
    const save = button(
      "Save objectives",
      () => {
        const steps = editor.getSteps();
        if (editor.hasBlank()) {
          alert("Fill in or remove each blank objective.");
          return;
        }
        if (!steps.length) {
          alert("Keep at least one objective.");
          return;
        }
        p.steps = steps;
        t.done =
          required(p).length && required(p).every((x) => x.done) ? "once" : "";
        LXP.render();
      },
      "primary",
    );
    save.type = "button";
    detail.append(save);
    container.append(detail);
  }
  function renderCard(t) {
    const p = t.eventPlan,
      meta = templates[p.kind] || templates.general,
      date = dateOf(t),
      card = el("article", undefined, "event-card"),
      req = required(p),
      done = req.filter((x) => x.done).length;
    const [mark, color] = tattooKinds[p.kind] || tattooKinds.general;
    card.classList.add("tattoo-card");
    card.style.setProperty("--tattoo-accent", color);
    const art = holidayBanner(p.kind, date);
    if (art) {
      card.classList.add("seasonal-card");
      if (featureOn("seasonArtwork")) card.append(art);
    }
    const heading = el("div", undefined, "tattoo-heading"),
      copy = el("div");
    copy.append(
      el("h3", t.name),
      el(
        "p",
        fmt(date) +
          (p.returnDate ? " – " + fmt(p.returnDate) : "") +
          " · " +
          meta.name +
          " · " +
          done +
          "/" +
          req.length +
          " core objectives",
        "event-meta",
      ),
    );
    if (featureOn("tattoos"))
      heading.append(
        tattoo(mark, "tattoo-badge"),
        copy,
        tattoo(mark, "tattoo-watermark"),
      );
    else heading.append(copy);
    card.append(heading);
    const bar = el("progress");
    bar.max = req.length || 1;
    bar.value = done;
    card.append(bar);
    for (const step of p.steps) {
      if (!stepVisible(p, step)) continue;
      const start = target(t, step),
        end = target(t, step, true),
        r = el("div", undefined, "event-step" + (step.done ? " done" : "")),
        info = el("div");
      const due = start === end ? fmt(end) : fmt(start) + " – " + fmt(end);
      const today = day();
      const prep = !step.anchor && step.from < 0;
      const locked = !prep && today < start;
      const phase =
        step.anchor === "during"
          ? "During trip"
          : step.anchor === "return"
            ? step.from > 0
              ? "After return"
              : "Return"
            : prep
              ? "Prep"
              : step.from > 0
                ? "Follow-up"
                : "Event day";
      const bonus = step.done ? step.speedBonus || 0 : speedBonus(t, step);
      const status = step.done
        ? "Completed " + fmt(step.done)
        : locked
          ? "Upcoming"
          : today > end
            ? "Past target date"
            : today < start
              ? "Can complete early"
              : "Ready";
      info.append(
        el("strong", step.name),
        el(
          "small",
          (step.bonus ? "Bonus · " : "") +
            phase +
            " · " +
            (prep ? "Suggested: " : "") +
            due +
            " · " +
            status +
            " · " +
            [0, 25, 50, 100][step.diff] +
            " XP",
          step.bonus ? "event-bonus" : "muted",
        ),
      );
      if (bonus)
        info.append(
          el(
            "small",
            "⚡ " +
              (step.done ? "Earned" : "Available") +
              " +" +
              bonus +
              " XP early action bonus",
            "reward",
          ),
        );
      const b = button(
        step.done ? "✓ Done" : locked ? "Not yet" : "Complete",
        () => {
          if (step.done || (!prep && day() < start)) return;
          if (
            day() > end &&
            !confirm(
              "This objective is past its suggested date. Log it as completed now?",
            )
          )
            return;
          step.speedBonus = speedBonus(t, step);
          step.done = day();
          if (required(p).every((x) => x.done)) t.done = "once";
          LXP.reward(
            t.name + ": " + step.name,
            step.diff,
            p.kind === "birthday" || p.kind === "anniversary",
            step.speedBonus,
          );
        },
        "primary",
      );
      b.disabled = !!step.done || locked;
      r.classList.add(
        step.bonus
          ? "tattoo-bonus"
          : step.from < 0
            ? "tattoo-prep"
            : step.from > 0
              ? "tattoo-follow"
              : "tattoo-day",
      );
      if (featureOn("tattoos"))
        r.append(tattoo(objectiveTattoo(step.name, step), "task-tattoo"));
      r.append(info, b);
      card.append(r);
      if (step.tool) card.append(listTool(t, step.tool));
      if (
        p.kind === "christmas" &&
        [0, 1, 2].includes(step.id) &&
        featureOn("giftTools")
      )
        card.append(giftSubset(t, step));
    }
    editObjectives(t, card);
    const settings = el("details"),
      summary = el("summary", "Event settings");
    settings.append(summary);
    const select = el("select");
    select.setAttribute("aria-label", "Event type");
    for (const [k, v] of Object.entries(templates))
      select.add(new Option(v.name, k));
    select.value = p.kind;
    select.disabled = p.steps.some((x) => x.done);
    select.onchange = () => {
      if (p.steps.some((x) => x.done)) return;
      if (!confirm("Replace this checklist with the new template?")) {
        select.value = p.kind;
        return;
      }
      const created = t.eventPlan.createdAt;
      t.eventPlan = makePlan(select.value);
      t.eventPlan.createdAt = created;
      LXP.render();
    };
    settings.append(select);
    const d = el("input");
    d.type = "date";
    d.value = date;
    d.setAttribute("aria-label", "Event date");
    d.disabled = !!t.holidayKey;
    if (p.returnDate) d.max = p.returnDate;
    d.onchange = () => {
      if (!d.value || !d.reportValidity()) return;
      t.eventStart = d.value;
      LXP.render();
    };
    const label = el(
      "label",
      p.kind === "travel" ? "Departure date" : "Event date",
    );
    label.append(d);
    settings.append(label);
    if (p.kind === "travel") {
      const back = el("input"),
        caption = el("label", "Return date");
      back.type = "date";
      back.min = date;
      back.value = p.returnDate || date;
      back.onchange = () => {
        if (back.value && back.reportValidity()) {
          p.returnDate = back.value;
          LXP.render();
        }
      };
      caption.append(back);
      settings.append(caption);
    }
    settings.append(
      button(
        "Remove event mission",
        () => {
          if (!confirm("Remove this event checklist? Earned XP will remain."))
            return;
          if (t.holidayKey) {
            const prefs = LXP.state.holidayPrefs;
            prefs.dismissed.push(t.holidayKey);
          }
          LXP.state.tasks = LXP.state.tasks.filter((x) => x !== t);
          LXP.render();
        },
        "danger",
      ),
    );
    card.append(settings);
    return card;
  }
  const panel = $("dashboardpanel");
  panel.innerHTML =
    '<div class="dash-hero"><div class="dash-eyebrow" id="dashDate"></div><div id="dashClock" style="font-size:clamp(22px,5vw,32px);font-weight:750;font-variant-numeric:tabular-nums;color:#f4c1dc;margin:6px 0"></div><small id="dashZone" class="muted"></small><h2 id="dashGreeting">Your life, organized.</h2><p>Small objectives. Real accomplishments.</p><p class="muted" id="earlyNotice">⚡ Early action: +50% XP within 2 hours, +25% within 24 hours, +10% within 72 hours of objective availability. No loss of base XP.</p><div class="dash-metrics" id="dashMetrics"></div><div class="dash-actions"><button class="primary" id="dashNew">+ Add event</button><button id="dashLog">Log activity</button></div></div><div class="panel" id="dashCreate" hidden><h2>Plan a life event</h2><form id="dashEventForm"><label>Event name<input id="eventTitle" required maxlength="100" placeholder="e.g. Aunt’s birthday"></label><label><span id="dateCaption">Event date</span><input id="eventDate" type="date" required></label><label id="backLabel" hidden>Return date<input id="backDate" type="date" disabled></label><label>Mission template<select id="eventKind"><option value="auto">Detect from event name</option></select></label><div id="eventObjectiveEditor"></div><button class="primary" type="submit">Create event mission</button> <button type="button" id="dashCancel">Cancel</button></form></div><div class="panel"><h2>Upcoming & active events</h2><div id="dashEvents"></div><button id="dashAllEvents">View all missions</button></div><div class="panel"><h2>Life areas</h2><div class="dash-grid" id="dashAreas"></div></div><div class="panel"><h2>Recent accomplishments</h2><div class="dash-feed" id="dashFeed"></div></div>';
  $("seasonSettings").innerHTML =
    '<div class="panel"><h2>Seasonal missions</h2><p class="muted">Optional annual holiday campaigns. Canadian Thanksgiving calendar. Choose which occasions you observe.</p><label><input type="checkbox" id="holidayEnabled"> Automatically add holiday missions</label><details><summary>Choose holidays</summary><div id="holidayTypes"></div></details><div id="holidayUpcoming" class="muted"></div></div>';
  for (const [k, t] of Object.entries(templates))
    $("eventKind").add(new Option(t.name, k));
  $("eventDate").value = day();
  let draftEditor, draftKind;
  $("eventDate").oninput = () => ($("backDate").min = $("eventDate").value);
  function syncDraft(force = false) {
    const selected = $("eventKind").value,
      type = selected === "auto" ? kind($("eventTitle").value) : selected;
    if (force || draftKind !== type || !draftEditor) {
      if (
        !force &&
        draftEditor &&
        draftEditor.dirty &&
        !confirm("Replace your edited checklist with the detected template?")
      ) {
        $("eventKind").value = draftKind;
        return;
      }
      const travel = type === "travel";
      $("dateCaption").textContent = travel ? "Departure date" : "Event date";
      $("backLabel").hidden = !travel;
      $("backLabel").style.display = travel ? "" : "none";
      $("backDate").disabled = !travel;
      $("backDate").required = travel;
      $("eventDate").oninput();
      draftKind = type;
      draftEditor = objectiveEditor(
        $("eventObjectiveEditor"),
        makePlan(type).steps,
        { travel },
      );
    }
  }
  $("eventTitle").addEventListener("change", () => syncDraft());
  $("eventKind").onchange = () => {
    if (
      draftEditor &&
      !confirm("Replace the draft objectives with the selected template?")
    ) {
      $("eventKind").value = draftKind;
      return;
    }
    syncDraft(true);
  };
  $("dashNew").onclick = () => {
    $("dashCreate").hidden = false;
    syncDraft();
    $("eventTitle").focus();
  };
  $("dashCancel").onclick = () => {
    $("dashCreate").hidden = true;
  };
  $("dashLog").onclick = () => go("activities");
  $("dashAllEvents").onclick = () => go("missions");
  $("dashEventForm").onsubmit = (e) => {
    e.preventDefault();
    const name = $("eventTitle").value.trim(),
      date = $("eventDate").value,
      k = $("eventKind").value;
    if (!name || !date) return;
    syncDraft();
    if (!$("dashEventForm").reportValidity()) return;
    const type = draftKind;
    const steps = draftEditor.getSteps();
    if (draftEditor.hasBlank() || !steps.length) {
      alert("Fill in or remove blank objectives and keep at least one.");
      return;
    }
    if (
      LXP.state.tasks.some(
        (t) =>
          t.name.toLowerCase() === name.toLowerCase() && dateOf(t) === date,
      )
    ) {
      alert("An event with that name and date already exists.");
      return;
    }
    LXP.state.tasks.push({
      id: "event-" + Date.now() + "-" + Math.random().toString(36).slice(2),
      name,
      category: templates[type].category,
      difficulty: 2,
      frequency: "once",
      done: "",
      eventStart: date,
      eventPlan: {
        ...makePlan(type),
        steps,
        returnDate: type === "travel" ? $("backDate").value : undefined,
      },
    });
    $("backDate").value = "";
    $("eventKind").value = "auto";
    draftEditor = null;
    draftKind = null;
    $("eventTitle").value = "";
    $("dashCreate").hidden = true;
    LXP.render();
  };
  const areas = [
    [
      "📋",
      "Daily missions",
      "Your routine, lifestyle and relationships",
      "missions",
    ],
    ["📅", "Calendar", "Import upcoming plans and appointments", "calendar"],
    ["💪", "Health & fitness", "Activity goals and Health Connect", "fitness"],
    ["📍", "Places & travel", "Destinations and walking goals", "map"],
    [
      "✨",
      "Life activities",
      "Log things you already accomplished",
      "activities",
    ],
    ["🏠", "My life", "Relationships, home and transportation", "profile"],
    ["👤", "Avatar", "Optional character customization", "life"],
  ];
  for (const [icon, name, desc, tab] of areas) {
    const b = button("", () => go(tab), "dash-tile");
    b.append(
      el("span", icon, "tile-icon"),
      el("strong", name),
      el("small", desc),
    );
    $("dashAreas").append(b);
  }
  function draw() {
    prepare();
    $("earlyNotice").hidden = !featureOn("earlyXP");
    drawHolidaySettings();
    const state = LXP.state,
      today = day();
    $("dashDate").textContent = LXPClock.date().toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const name = state.localDisplayName || state.creator?.name;
    $("dashGreeting").textContent = name
      ? "Welcome, " + name
      : "Your life, organized.";
    $("dashMetrics").replaceChildren();
    const events = eventList(),
      active = events.filter(
        (t) =>
          !required(t.eventPlan).every((x) => x.done) ||
          t.eventPlan.steps.some(
            (x) =>
              x.bonus &&
              stepVisible(t.eventPlan, x) &&
              !x.done &&
              target(t, x, true) >= today,
          ),
      );
    const ready = active.reduce(
      (n, t) =>
        n +
        t.eventPlan.steps.filter(
          (x) =>
            stepVisible(t.eventPlan, x) &&
            !x.done &&
            (x.from < 0 || target(t, x) <= today) &&
            target(t, x, true) >= today,
        ).length,
      0,
    );
    for (const [n, v] of [
      [
        "XP earned today",
        state.log
          .filter((x) => x.day === today)
          .reduce((sum, x) => sum + (Number(x.xp) || 0), 0),
      ],
      ["Ready event steps", ready],
      ["Active events", active.length],
    ]) {
      const d = el("div", undefined, "dash-metric");
      d.append(el("strong", String(v)), el("small", n));
      $("dashMetrics").append(d);
    }
    const dest = $("dashEvents"),
      all = $("eventMissionList");
    dest.replaceChildren();
    all.replaceChildren();
    if (!active.length)
      dest.append(
        el(
          "p",
          "No active event missions. Add an event or import one from your calendar.",
          "dash-empty",
        ),
      );
    for (const t of active.slice(0, 4)) dest.append(renderCard(t));
    if (events.length) {
      all.append(el("h3", "Event missions"));
      for (const t of events) all.append(renderCard(t));
    }
    const feed = $("dashFeed");
    feed.replaceChildren();
    for (const x of state.log.slice(0, 5)) {
      const r = el("div");
      r.append(el("div", x.name), el("span", "+" + x.xp + " XP"));
      feed.append(r);
    }
    if (!state.log.length)
      feed.append(
        el("p", "Your completed activities will appear here.", "muted"),
      );
  }
  function drawHolidaySettings() {
    const prefs = LXP.state.holidayPrefs;
    const enabled = $("holidayEnabled");
    enabled.checked = prefs.enabled;
    enabled.onchange = () => {
      prefs.enabled = enabled.checked;
      LXP.render();
    };
    const box = $("holidayTypes");
    box.replaceChildren();
    for (const k of [
      "christmas",
      "newyear",
      "thanksgiving",
      "halloween",
      "valentine",
    ]) {
      const label = el("label");
      label.style.cssText =
        "display:flex;gap:8px;align-items:center;margin:8px 0";
      const check = el("input");
      check.type = "checkbox";
      check.checked = prefs.types.includes(k);
      check.onchange = () => {
        prefs.types = check.checked
          ? [...new Set([...prefs.types, k])]
          : prefs.types.filter((x) => x !== k);
        LXP.render();
      };
      label.append(
        check,
        document.createTextNode(templates[k].icon + " " + templates[k].name),
      );
      box.append(label);
    }
    const y = LXPClock.date().getFullYear();
    const upcoming = [...holidayDates(y), ...holidayDates(y + 1)]
      .filter(([k, d]) => prefs.types.includes(k) && d >= day())
      .sort((a, b) => a[1].localeCompare(b[1]))[0];
    $("holidayUpcoming").textContent =
      prefs.enabled && upcoming
        ? "Next selected holiday: " +
          templates[upcoming[0]].name +
          " · " +
          fmt(upcoming[1])
        : "Automatic holiday suggestions disabled or no holidays selected.";
  }
  for (const [key, template] of Object.entries(templates)) {
    $("campaignTemplate").add(new Option(template.name, key));
  }
  window.LXPEventPlans = {
    campaignSteps: (key) => templates[key]?.steps.map(([name]) => name),
    prepare,
    draw,
    detect: kind,
    label: (n) => templates[kind(n)].name + " checklist",
  };
  prepare();
  LXP.render();
})();
