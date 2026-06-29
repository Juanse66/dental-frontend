import { useState } from "react";

function App() {
  const [image, setImage] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [planResult, setPlanResult] = useState(null);
  const [pricingResult, setPricingResult] = useState(null);
  const [cdcpResult, setCdcpResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleUpload() {
    if (!image) {
      alert("Please select an image first.");
      return;
    }

    setLoading(true);

    try {
      // STEP 1 — Scan Image
      const form = new FormData();
      form.append("image", image);

      const scanResponse = await fetch(
        "http://127.0.0.1:5000/api/scan",
        {
          method: "POST",
          body: form,
        }
      );

      const scanData = await scanResponse.json();
      setScanResult(scanData);

      // STEP 2 — Treatment Plan
      const planResponse = await fetch(
        "http://127.0.0.1:5000/api/plan",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(scanData),
        }
      );

      const planData = await planResponse.json();
      setPlanResult(planData);

      // STEP 3 — Pricing
      const recommendedPlan = planData.options.find(
        (p) => p.id === planData.recommendedId
      );

      const pricingResponse = await fetch(
        "http://127.0.0.1:5000/api/pricing",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            estimatedBaseCostCAD:
              recommendedPlan.estimatedBaseCostCAD,
          }),
        }
      );

      const pricingData = await pricingResponse.json();
      setPricingResult(pricingData);

      // STEP 4 — CDCP
      const cheapestClinic = pricingData.quotes[0];

      const cdcpResponse = await fetch(
        "http://127.0.0.1:5000/api/cdcp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            totalCAD: cheapestClinic.totalCAD,
            adjustedFamilyIncome: 75000,
            patientAge: 30,
          }),
        }
      );

      const cdcpData = await cdcpResponse.json();
      setCdcpResult(cdcpData);
    } catch (err) {
      console.error(err);
      alert("An error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h1>Dental Scanner App</h1>

      <input
        type="file"
        onChange={(e) => setImage(e.target.files[0])}
      />

      <br />
      <br />

      <button onClick={handleUpload}>
        {loading ? "Loading..." : "Analyze Image"}
      </button>

      {scanResult && (
        <div>
          <h2>Scan Results</h2>
          <p>
            <strong>Overall Risk:</strong>{" "}
            {scanResult.overallRisk}
          </p>

          <h3>Findings</h3>

          {scanResult.findings.map((f, index) => (
            <div key={index}>
              Tooth {f.toothId} — {f.severity} — {f.status}
            </div>
          ))}
        </div>
      )}

      {planResult && (
        <div>
          <h2>Treatment Plans</h2>

          {planResult.options.map((plan) => (
            <div
              key={plan.id}
              style={{
                border: "1px solid gray",
                padding: "10px",
                marginBottom: "10px",
              }}
            >
              <h3>{plan.name}</h3>

              <p>{plan.description}</p>

              <p>
                <strong>Urgency:</strong> {plan.urgency}
              </p>

              <p>
                <strong>Estimated Cost:</strong> $
                {plan.estimatedBaseCostCAD}
              </p>

              {plan.id === planResult.recommendedId && (
                <p>
                  <strong>Recommended Plan</strong>
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {pricingResult && (
        <div>
          <h2>Clinic Pricing</h2>

          {pricingResult.quotes.map((clinic, index) => (
            <div
              key={index}
              style={{
                border: "1px solid lightgray",
                padding: "10px",
                marginBottom: "10px",
              }}
            >
              <h3>{clinic.clinicName}</h3>

              <p>{clinic.address}</p>

              <p>
                <strong>Total Cost:</strong> $
                {clinic.totalCAD}
              </p>

              <p>
                <strong>Rating:</strong> {clinic.rating}
              </p>

              <p>
                <strong>Wait:</strong> {clinic.waitWeeks} week(s)
              </p>
            </div>
          ))}
        </div>
      )}

      {cdcpResult && (
        <div>
          <h2>CDCP Coverage</h2>

          <p>
            <strong>Coverage:</strong>{" "}
            {cdcpResult.coveragePercent}%
          </p>

          <p>
            <strong>CDCP Pays:</strong> $
            {cdcpResult.cdcpPaysCAD}
          </p>

          <p>
            <strong>Patient Pays:</strong> $
            {cdcpResult.patientPaysCAD}
          </p>
        </div>
      )}
    </div>
  );
}

export default App;