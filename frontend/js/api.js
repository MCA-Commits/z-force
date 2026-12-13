/* Set API_BASE to your teammate's Flask server address when integration is ready. */
window.API_BASE = "http://127.0.0.1:5000";

window.EnergyAPI = {
  async getHealth() {
    try {
      const response = await fetch(`${window.API_BASE}/health`);
      if (!response.ok) throw new Error("API unavailable");
      return await response.json();
    } catch (error) {
      console.info("Backend is not connected yet. Frontend calculations are running locally.");
      return null;
    }
  },
  async analyze(payload) {
    const response = await fetch(`${window.API_BASE}/api/analyze-bill`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error("Could not analyze data with the backend.");
    return response.json();
  }
};