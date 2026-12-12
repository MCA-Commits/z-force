/* Electricity calculations. All energy values are expressed in kWh. */
window.EnergyCalculator = (() => {
  const monthlyEnergy = ({ power, quantity = 1, hours, days = 30 }) =>
    (Number(power) * Number(quantity) * Number(hours) * Number(days)) / 1000;

  const totals = (appliances, tariff, emissionFactor) => {
    const energy = appliances.reduce((sum, item) => sum + monthlyEnergy(item), 0);
    return {
      energy,
      cost: energy * Number(tariff),
      carbon: energy * Number(emissionFactor)
    };
  };

  return { monthlyEnergy, totals };
})();
