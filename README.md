### 🌱**Personal Electricity Footprint Estimator**

Team Members :

Abisekalathan - 26MCR004 \
Dharaneesh - 26MCR017 \
Karthekan - 26MCR041 \
Vishwanth - 26MCR117 


#### \## 📌Project Overview 

The \*\*Personal Carbon \& Electricity Footprint Estimator\*\* is an interactive web application designed to help households understand, monitor, and reduce their electricity consumption  footprint.



Many households struggle to identify which appliances and daily habits contribute most to their electricity bills and environmental impact. This project addresses that problem by providing an easy-to-use calculator and electricity bill analyzer that generates meaningful insights and actionable recommendations.



#### \## 🎯Problem Statement



Households want to reduce electricity expenses and environmental impact but often lack clear information about:

\- Which appliances consume the most electricity.

\- How daily appliance usage affects monthly electricity bills.

\- How much  electricity consumption.

\- What changes can help reduce energy consumption and costs.



#### \## 💡Proposed Solution



The application allows users to:

\- Enter electrical appliances and their daily usage hours.

\- Calculate estimated electricity consumption in kWh.

\- Estimate monthly electricity expenses.

\- Analyze electricity bill details.

\- Estimate  electricity consumption.

\- Visualize energy usage through interactive charts.

\- Receive personalized energy-saving recommendations.



#### \## 🛠️Tech Stack



###### \### Frontend

\- HTML5

\- CSS3

\- JavaScript



###### \### Backend \& Data Processing

\- Python

\- Pandas



###### \### Data Visualization

\- Chart.js



###### \## ✨Key Features



\- \*\*Appliance Usage Calculator:\*\* Estimate electricity consumption based on appliance power ratings and usage hours.

\- \*\*Electricity Bill Analyzer:\*\* Analyze user-provided electricity bill information.

\- \*\*Monthly Cost Estimation:\*\* Calculate approximate monthly electricity expenses.

\- \*\*Carbon Footprint Estimation:\*\* 

\- \*\*Interactive Dashboard:\*\* Display energy consumption and costs using charts.

\- \*\*Energy-Saving Recommendations:\*\* Suggest practical ways to reduce electricity usage and expenses.



###### \## ⚙️How It Works



1\. Users enter appliance details, including wattage and daily usage hours.

2\. The system calculates electricity consumption.

3\. Python and Pandas process and analyze the relevant data.

4\. The application estimates electricity costs and carbon emissions.

5\. Chart.js displays consumption and cost comparisons.

6\. Users receive actionable energy-saving suggestions.



###### \## 📊Calculation Method



\*\*Electricity Consumption:\*\*



`Energy (kWh) = (Power (Watts) × Usage Hours) / 1000`



\*\*Estimated Monthly Cost:\*\*



`Monthly Cost = Monthly Energy Consumption × Electricity Tariff`



\*Note: Electricity tariffs and grid emission factors should be configurable according to the user's location.\*



###### \## 🚀Future Enhancements



\- Electricity bill image upload and automatic data extraction.

\- Appliance-wise energy consumption comparison.

\- Monthly and yearly consumption reports.

\- AI-powered energy-saving recommendations.

\- User authentication and personalized dashboards.

\- Historical electricity consumption tracking.




\## 📄License



This project is developed for educational and practical purposes.


```
z-force
├─ backend
│  └─ app.py
├─ frontend
│  ├─ css
│  │  ├─ responsive.css
│  │  └─ style.css
│  ├─ index.html
│  └─ js
│     ├─ api.js
│     ├─ calculator.js
│     ├─ charts.js
│     ├─ main.js
│     └─ recommendations.js
└─ README.md

```

## Running locally

Start the backend from the project root:

```powershell
python backend/app.py
```

In a second terminal, serve the frontend:

```powershell
python -m http.server 8000 --directory frontend
```

Open `http://localhost:8000` in your browser. The backend API runs at
`http://127.0.0.1:5000`.