// ===============================
// Form handling for resources page
// ===============================

// -------------- Helpers --------------
function $(id) {
  return document.getElementById(id);
}

function logSection(title, data) {
  console.group(title);
  console.log(data);
  console.groupEnd();
}

// -------------- Form wiring --------------
document.addEventListener("DOMContentLoaded", () => {
  const form = $("resourceForm");
  if (!form) {
    console.warn("resourceForm not found. Ensure the form has id=\"resourceForm\".");
    return;
  }

  form.addEventListener("submit", onSubmit);
});

async function onSubmit(event) {
  event.preventDefault();

  const submitter = event.submitter;
  const actionValue = submitter && submitter.value ? submitter.value : "create";

  // ===============================
  // Clean + validate BEFORE sending
  // ===============================

  const nameValue = $("resourceName")?.value.trim() ?? "";
  const descriptionValue = $("resourceDescription")?.value.trim() ?? "";
  const availableValue = $("resourceAvailable")?.value ?? "";
  const priceValue = $("resourcePrice")?.value ?? "";
  const priceUnitValue = $("resourcePriceUnit")?.value ?? "";

  if (!nameValue || !descriptionValue) {
    console.warn("Form invalid — submission blocked.");
    alert("Please fill all required fields correctly.");
    return;
  }

  // ===============================
  // Build CLEAN payload
  // ===============================

  const payload = {
    action: actionValue,
    resourceName: nameValue,
    resourceDescription: descriptionValue,
    resourceAvailable: availableValue,
    resourcePrice: priceValue,
    resourcePriceUnit: priceUnitValue
  };

  logSection("Sending payload to httpbin.org/post", payload);

  try {
    // Optional: disable button while sending
    submitter.disabled = true;

    const response = await fetch("https://httpbin.org/post", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(`HTTP ${response.status} ${response.statusText}\n${text}`);
    }

    const data = await response.json();

    console.group("Response from httpbin.org");
    console.log("Status:", response.status);
    console.log("URL:", data.url);
    console.log("You sent (echo):", data.json);
    console.groupEnd();

    alert("Resource successfully submitted!");

  } catch (err) {
    console.error("POST error:", err);
    alert("Server error. Please try again.");
  } finally {
    submitter.disabled = false;
  }
}
