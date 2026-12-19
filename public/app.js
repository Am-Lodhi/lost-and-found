const reportForm = document.querySelector("#report-form");
const formMessage = document.querySelector("#form-message");
const listMessage = document.querySelector("#list-message");
const itemsList = document.querySelector("#items-list");
const typeFilter = document.querySelector("#type-filter");

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function itemCard(item) {
  const card = element("article", "item-card");
  const top = element("div", "card-topline");
  top.append(element("span", `badge badge-${item.type}`, item.type === "lost" ? "Lost" : "Found"));
  top.append(element("span", "item-date", item.eventDate || new Date(item.createdAt).toLocaleDateString()));
  card.append(top);
  if (item.photoUrl) {
    const image = element("img", "item-photo");
    image.src = item.photoUrl;
    image.alt = `Photo of ${item.title}`;
    image.loading = "lazy";
    card.append(image);
  }
  card.append(element("h3", "", item.title));
  card.append(element("p", "item-category", item.category));
  card.append(element("p", "item-description", item.description));
  const attributes = element("div", "item-attributes");
  attributes.append(element("span", "", `⌖ ${item.location}`));
  if (item.color) attributes.append(element("span", "", `Color: ${item.color}`));
  card.append(attributes);
  if (item.type === "found" && item.status === "open") {
    const button = element("button", "button button-outline", "This might be mine");
    button.type = "button";
    button.addEventListener("click", () => showClaimForm(card, item._id));
    card.append(button);
  } else if (item.status !== "open") {
    card.append(element("span", "status-label", item.status));
  }
  return card;
}

function showClaimForm(card, itemId) {
  if (card.querySelector(".claim-form")) return;
  const form = element("form", "claim-form");
  const name = element("input");
  name.name = "name";
  name.placeholder = "Your name";
  name.required = true;
  const email = element("input");
  email.name = "email";
  email.type = "email";
  email.placeholder = "Your email";
  email.required = true;
  const message = element("textarea");
  message.name = "message";
  message.placeholder = "Tell us how you can identify this item";
  message.required = true;
  const submit = element("button", "button button-dark", "Submit claim");
  submit.type = "submit";
  const feedback = element("p", "form-message");
  feedback.setAttribute("role", "status");
  form.append(name, email, message, submit, feedback);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    feedback.textContent = "Submitting…";
    const payload = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch(`/api/items/${encodeURIComponent(itemId)}/claims`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Claim could not be submitted");
      feedback.textContent = result.message;
      submit.disabled = true;
    } catch (error) {
      feedback.textContent = error.message;
    }
  });
  card.append(form);
}

async function loadItems() {
  listMessage.textContent = "Loading reports…";
  itemsList.replaceChildren();
  const query = typeFilter.value ? `?type=${encodeURIComponent(typeFilter.value)}` : "";
  try {
    const response = await fetch(`/api/items${query}`);
    const reports = await response.json();
    if (!response.ok) throw new Error(reports.error || "Reports could not be loaded");
    if (!reports.length) {
      listMessage.textContent = "No reports yet. Be the first to post one.";
      return;
    }
    listMessage.textContent = "";
    for (const report of reports) itemsList.append(itemCard(report));
  } catch (error) {
    listMessage.textContent = error.message;
  }
}

function readPhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    if (file.size > 5 * 1024 * 1024) return reject(new Error("Photo must be 5 MB or smaller."));
    const reader = new FileReader();
    reader.onload = () => resolve({ contentType: file.type, data: reader.result });
    reader.onerror = () => reject(new Error("The photo could not be read."));
    reader.readAsDataURL(file);
  });
}

reportForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submit = reportForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  formMessage.textContent = "Publishing…";
  try {
    const values = Object.fromEntries(new FormData(reportForm));
    values.photo = await readPhoto(reportForm.elements.photo.files[0]);
    const response = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Report could not be published");
    reportForm.reset();
    formMessage.textContent = "Your report is live. Thank you for helping.";
    await loadItems();
  } catch (error) {
    formMessage.textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});

typeFilter.addEventListener("change", loadItems);
loadItems();
