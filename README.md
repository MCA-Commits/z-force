# 🌱 Personal Carbon & Electricity Footprint Estimator

**Live Demo:** https://mca-commits.github.io/z-force/frontend/

**Team Members:**
- Abisekalathan - 26MCR004
- Dharaneesh - 26MCR017
- Karthekan - 26MCR041
- Vishwanth - 26MCR117

---

## 📌 Project Overview

The **Personal Carbon & Electricity Footprint Estimator (EcoTrack)** is an interactive web application designed to help households understand, monitor, and reduce their electricity consumption and carbon footprint.

Many households struggle to identify which appliances and daily habits contribute most to their electricity bills and environmental impact. This project addresses that problem by providing an easy-to-use calculator and electricity bill analyzer that generates meaningful insights and actionable recommendations.

---

## 🎯 Problem Statement

Households want to reduce electricity expenses and environmental impact but often lack clear information about:
- Which appliances consume the most electricity.
- How daily appliance usage affects monthly electricity bills.
- How much carbon emission is associated with their electricity consumption.
- What changes can help reduce energy consumption and costs.

---

## 💡 Proposed Solution

The application allows users to:
- Enter electrical appliances and their daily usage hours.
- Calculate estimated electricity consumption in kWh.
- Estimate monthly electricity expenses.
- Analyze electricity bill details.
- Estimate carbon emissions based on electricity consumption.
- Visualize energy usage through interactive charts.
- Receive personalized energy-saving recommendations.

---

## 🛠️ Tech Stack

### Frontend
- HTML5
- CSS3
- JavaScript (Vanilla JS)

### Backend
- Python (Standard Library `http.server`)

### Data Visualization
- Chart.js

---

## 📁 Project Structure

```text
z-force/
├── frontend/
│   ├── index.html
│   ├── css/
│   │   ├── style.css
│   │   └── responsive.css
│   └── js/
│       ├── api.js
│       ├── calculator.js
│       ├── charts.js
│       ├── main.js
│       └── recommendations.js
├── backend/
│   └── app.py
└── README.md
```

---

## ✨ Key Features

- **Appliance Usage Calculator:** Estimate electricity consumption based on appliance power ratings, quantity, and usage hours.
- **Electricity Bill Analyzer:** Compare actual billed units and amounts against appliance estimates.
- **Monthly Cost Estimation:** Calculate approximate monthly electricity expenses using configurable tariffs.
- **Carbon Footprint Estimation:** Estimate monthly CO₂ emissions from electricity consumption.
- **Interactive Dashboard:** Display energy consumption and appliance share using Chart.js charts.
- **Energy-Saving Recommendations:** Suggest practical ways to reduce electricity usage and expenses.

---

## ⚙️ How It Works

1. Users enter appliance details, including wattage, quantity, daily usage hours, and days per month.
2. The application calculates monthly electricity consumption (`kWh`).
3. It estimates monthly electricity costs and CO₂ emissions using configurable tariff and emission factors.
4. Chart.js displays consumption and energy share comparisons.
5. Users can compare their actual electricity bill and view actionable energy-saving suggestions.

---

## 📊 Calculation Method

**Electricity Consumption:**
```text
Energy (kWh) = (Power (Watts) × Quantity × Usage Hours × Days) / 1000
```

**Estimated Monthly Cost:**
```text
Monthly Cost = Monthly Energy Consumption × Electricity Tariff
```

**Estimated Carbon Emissions:**
```text
Carbon Emissions (kg CO₂) = Energy Consumption (kWh) × Grid Emission Factor
```

*Note: Electricity tariffs and grid emission factors are configurable in the Estimate Settings panel according to the user's location.*

---

## 🚀 Running Locally

- **Frontend:** Open `frontend/index.html` directly in any browser (or serve `frontend/` with a local static server).
- **Backend API (optional):**
  ```bash
  python backend/app.py
  ```

---

## 🔮 Future Enhancements

- Electricity bill image upload and automatic data extraction (OCR).
- Appliance-wise energy consumption comparison over time.
- Monthly and yearly consumption reports.
- AI-powered energy-saving recommendations.
- User authentication and personalized dashboards.
- Historical electricity consumption tracking.

---

## 📄 License

This project is developed for educational and practical purposes.
