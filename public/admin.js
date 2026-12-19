const loginForm = document.querySelector("#admin-login");
const tokenInput = document.querySelector("#admin-token");
const adminMessage = document.querySelector("#admin-message");
const adminItems = document.querySelector("#admin-items");

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function createReport(item, token) {
  const card = element("article", "admin-card");
  const heading = element("div", "admin-card-heading");
  heading.append(element("span", `badge badge-${item.type}`, item.type));
  heading.append(element("h2", "", item.title));
  card.append(heading);
  card.append(element("p", "muted", `${item.category} · ${item.location}${item.eventDate ? ` · ${item.eventDate}` : ""}`));
  card.append(element("p", "", item.description));
  card.append(element("p", "admin-contact", `Reporter: ${item.contactEmail}`));
  if (item.photoUrl) {
    const image = element("img", "admin-photo");
    image.src = item.photoUrl;
    image.alt = `Photo of ${item.title}`;
    image.loading = "lazy";
    card.append(image);
  }
  if (item.claims && item.claims.length) {
    const claimsHeading = element("h3", "", `Claims (${item.claims.length})`);
    card.append(claimsHeading);
    for (const claim of item.claims) {
      const claimBox = element("div", "claim-review");
      claimBox.append(element("strong", "", claim.name));
      claimBox.append(element("p", "muted", claim.email));
      claimBox.append(element("p", "", claim.message));
      claimBox.append(element("small", "", `Claim status: ${claim.status}`));
      card.append(claimBox);
    }
  }
  const statusForm = element("form", "status-form");
  const label = element("label", "", "Status");
  const select = element("select");
  select.name = "status";
  for (const status of ["open", "matched", "returned", "closed"]) {
    const option = element("option", "", status);
    option.value = status;
    option.selected = status === item.status;
    select.append(option);
  }
  label.append(select);
  const save = element("button", "button button-dark", "Save status");
  save.type = "submit";
  const feedback = element("span", "form-message");
  statusForm.append(label, save, feedback);
  statusForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    save.disabled = true;
    try {
      const response = await fetch(`/api/admin/items/${encodeURIComponent(item._id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: select.value })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Status could not be updated");
      feedback.textContent = "Saved";
    } catch (error) {
      feedback.textContent = error.message;
    } finally {
      save.disabled = false;
    }
  });
  card.append(statusForm);
  return card;
}

async function loadAdminItems(token) {
  adminMessage.textContent = "Loading reports…";
  adminItems.replaceChildren();
  try {
    const response = await fetch("/api/admin/items", { headers: { Authorization: `Bearer ${token}` } });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Reports could not be loaded");
    if (!result.length) {
      adminMessage.textContent = "No reports have been submitted yet.";
      return;
    }
    adminMessage.textContent = `${result.length} report(s)`;
    for (const item of result) adminItems.append(createReport(item, token));
  } catch (error) {
    adminMessage.textContent = error.message;
  }
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const token = tokenInput.value;
  sessionStorage.setItem("adminToken", token);
  loadAdminItems(token);
});

const savedToken = sessionStorage.getItem("adminToken");
if (savedToken) {
  tokenInput.value = savedToken;
  loadAdminItems(savedToken);
}
