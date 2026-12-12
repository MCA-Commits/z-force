window.EnergyRecommendations = (() => {
  function get(appliances) {
    const tips = [
      { icon: "☼", title: "Make use of daylight", text: "Open curtains during the day when natural light is sufficient." },
      { icon: "ϟ", title: "Switch off idle appliances", text: "Turn off lights, fans and devices when they are not needed." },
      { icon: "❄", title: "Review cooling settings", text: "Use fans and air conditioning thoughtfully, based on comfort and conditions." }
    ];
    if (!appliances.length) return tips;
    const highest = [...appliances].sort((a,b) =>
      EnergyCalculator.monthlyEnergy(b) - EnergyCalculator.monthlyEnergy(a))[0];
    const highestUsage = EnergyCalculator.monthlyEnergy(highest);
    tips.unshift({
      icon: "↗", title: `Review ${highest.name} usage`,
      text: `This is currently your largest estimated energy user at ${highestUsage.toFixed(1)} kWh per month. Check whether its operating hours can be reduced.`
    });
    return tips;
  }

  function render(appliances) {
    const container = document.getElementById("recommendationList");
    container.innerHTML = get(appliances).map(tip => `
      <article class="recommendation-card">
        <span class="rec-icon">${tip.icon}</span>
        <div><h3>${escapeHTML(tip.title)}</h3><p>${escapeHTML(tip.text)}</p></div>
      </article>`).join("");
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    }[char]));
  }
  return { render };
})();
