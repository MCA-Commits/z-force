(() => {
  const $ = id => document.getElementById(id);

  let appliances = [];
  let editingId = null;
  let tariff = 8;
  let emissionFactor = 0.716;
  let toastTimer;

  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[char]));

  function notify(message) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function refresh() {
    const totals = EnergyCalculator.totals(appliances, tariff, emissionFactor);
    $("totalEnergy").textContent = totals.energy.toFixed(1);
    $("totalCost").textContent = Math.round(totals.cost).toLocaleString("en-IN");
    $("totalCarbon").textContent = totals.carbon.toFixed(1);
    $("applianceCount").textContent = appliances.length;
    $("tableSubtext").textContent = appliances.length
      ? `${appliances.length} appliance${appliances.length === 1 ? "" : "s"} being tracked`
      : "No appliances added yet.";
    renderTable();
    EnergyCharts.render(appliances);
    EnergyRecommendations.render(appliances);
  }

  function renderTable() {
    const tbody = $("applianceTable");
    if (!tbody) return;
    if (!appliances.length) {
      tbody.innerHTML = '<tr class="empty-row"><td colspan="6">Add your first appliance to see the breakdown here.</td></tr>';
      return;
    }
    tbody.innerHTML = appliances.map(item => `
      <tr>
        <td><span class="appliance-name">${escapeHTML(item.name)}</span><span class="appliance-sub">${item.days} days / month</span></td>
        <td>${item.power} W</td><td>${item.quantity}</td><td>${item.hours}</td>
        <td><strong>${EnergyCalculator.monthlyEnergy(item).toFixed(2)}</strong></td>
        <td><div class="row-actions">
          <button class="icon-button" data-edit="${item.id}" type="button">Edit</button>
          <button class="icon-button delete" data-delete="${item.id}" type="button">Delete</button>
        </div></td>
      </tr>`).join("");
  }

  $("applianceForm")?.addEventListener("submit", event => {
    event.preventDefault();
    const item = {
      id: editingId || (window.crypto?.randomUUID?.() ?? String(Date.now())),
      name: $("applianceName").value.trim(),
      power: Number($("power").value),
      quantity: Number($("quantity").value),
      hours: Number($("hours").value),
      days: Number($("days").value)
    };
    if (!item.name || item.power <= 0 || item.quantity < 1 || item.hours <= 0 ||
        item.hours > 24 || item.days < 1 || item.days > 31) {
      notify("Please enter valid appliance details.");
      return;
    }
    if (editingId) {
      appliances = appliances.map(existing => existing.id === editingId ? item : existing);
      editingId = null;
      $("submitAppliance").innerHTML = 'Add appliance <span>＋</span>';
      $("cancelEdit").classList.add("hidden");
      notify("Appliance updated.");
    } else {
      appliances.push(item);
      notify("Appliance added.");
    }
    $("applianceForm").reset();
    $("quantity").value = 1;
    $("days").value = 30;
    refresh();
  });

  $("applianceTable")?.addEventListener("click", event => {
    const editId = event.target.dataset.edit;
    const deleteId = event.target.dataset.delete;
    if (editId) {
      const item = appliances.find(entry => entry.id === editId);
      if (!item) return;
      editingId = item.id;
      $("applianceName").value = item.name;
      $("power").value = item.power;
      $("quantity").value = item.quantity;
      $("hours").value = item.hours;
      $("days").value = item.days;
      $("submitAppliance").textContent = "Save changes";
      $("cancelEdit").classList.remove("hidden");
      $("appliances")?.scrollIntoView({ behavior: "smooth" });
    }
    if (deleteId) {
      appliances = appliances.filter(item => item.id !== deleteId);
      if (editingId === deleteId) resetEdit();
      refresh();
      notify("Appliance deleted.");
    }
  });

  function resetEdit() {
    editingId = null;
    $("applianceForm")?.reset();
    if ($("quantity")) $("quantity").value = 1;
    if ($("days")) $("days").value = 30;
    if ($("submitAppliance")) $("submitAppliance").innerHTML = 'Add appliance <span>＋</span>';
    $("cancelEdit")?.classList.add("hidden");
  }
  $("cancelEdit")?.addEventListener("click", resetEdit);

  $("clearAll")?.addEventListener("click", () => {
    if (!appliances.length) return notify("There are no appliances to clear.");
    if (!confirm("Remove all appliance entries?")) return;
    appliances = [];
    resetEdit();
    refresh();
    notify("All appliance entries cleared.");
  });

  $("updateSettings")?.addEventListener("click", () => {
    const newTariff = Number($("tariff").value);
    const newFactor = Number($("emissionFactor").value);
    if (newTariff < 0 || newFactor < 0 || !Number.isFinite(newTariff) || !Number.isFinite(newFactor)) {
      notify("Enter valid non-negative settings.");
      return;
    }
    tariff = newTariff;
    emissionFactor = newFactor;
    refresh();
    notify("Estimate settings updated.");
  });

  $("billForm")?.addEventListener("submit", event => {
    event.preventDefault();
    const units = Number($("billUnits").value);
    const amount = Number($("billAmount").value);
    if (units < 0 || amount < 0) return notify("Enter valid bill values.");
    const estimate = EnergyCalculator.totals(appliances, tariff, emissionFactor);
    const difference = units - estimate.energy;
    const averageRate = units > 0 ? amount / units : 0;

    $("billResult").innerHTML = `
      <div class="bill-comparison"><h3>Bill comparison</h3>
        <div class="comparison-row"><span>Actual billed units</span><strong>${units.toFixed(1)} kWh</strong></div>
        <div class="comparison-row"><span>Appliance estimate</span><strong>${estimate.energy.toFixed(1)} kWh</strong></div>
        <div class="comparison-row"><span>Difference</span><strong>${Math.abs(difference).toFixed(1)} kWh ${difference > 0 ? "higher" : difference < 0 ? "lower" : "matched"}</strong></div>
        <div class="comparison-row"><span>Actual bill amount</span><strong>₹${amount.toLocaleString("en-IN")}</strong></div>
        <div class="comparison-row"><span>Average billed rate</span><strong>₹${averageRate.toFixed(2)} / kWh</strong></div>
        <p class="comparison-note">This is a basic comparison. Actual bills may include fixed charges, taxes, subsidies, slab rates, meter adjustments and other fees. The appliance estimate may not include every household load.</p>
      </div>`;
    notify("Bill comparison generated.");
  });

  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
      link.classList.add("active");
      $("sidebar")?.classList.remove("open");
    });
  });
  $("menuToggle")?.addEventListener("click", () => $("sidebar")?.classList.toggle("open"));

  EnergyAPI?.getHealth?.().then(status => {
    if (status) console.info("Connected to backend:", status);
  });
  refresh();
})();