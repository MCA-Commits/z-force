window.EnergyCharts = (() => {
  let usageChart;
  let shareChart;

  function render(appliances) {
    const labels = appliances.map(item => item.name);
    const values = appliances.map(item => EnergyCalculator.monthlyEnergy(item));
    document.getElementById("usageEmpty").classList.toggle("hidden", appliances.length > 0);
    document.getElementById("shareEmpty").classList.toggle("hidden", appliances.length > 0);

    if (usageChart) usageChart.destroy();
    if (shareChart) shareChart.destroy();

    const commonLegend = { labels: { color: "#78877e", font: { family: "DM Sans", size: 10 }, boxWidth: 9, usePointStyle: true } };
    usageChart = new Chart(document.getElementById("usageChart"), {
      type: "bar",
      data: { labels, datasets: [{ label: "Monthly kWh", data: values, backgroundColor: "#75a987", borderRadius: 6, maxBarThickness: 35 }] },
      options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: {
        x: { grid: { display: false }, ticks: { color: "#89958d", font: { size: 9 } } },
        y: { beginAtZero: true, grid: { color: "#edf0ec" }, ticks: { color: "#89958d", font: { size: 9 } } }
      } }
    });
    shareChart = new Chart(document.getElementById("shareChart"), {
      type: "doughnut",
      data: { labels, datasets: [{ data: values.length ? values : [1], backgroundColor: ["#3f805d","#9bbd91","#e1c47b","#87a7a0","#b3a4ce","#d68d78","#7897b6"], borderWidth: 3, borderColor: "#fff" }] },
      options: { maintainAspectRatio: false, cutout: "69%", plugins: { legend: { position: "bottom", ...commonLegend }, tooltip: { enabled: appliances.length > 0 } } }
    });
  }
  return { render };
})();
