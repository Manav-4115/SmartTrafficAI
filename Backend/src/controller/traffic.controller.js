

// Fake data for demo (later connect ML model)
let trafficData = {
  vehicles: 120,
  congestion: "medium",
  avgWait: 35
};

//  GET /traffic/data
export const getTrafficData = (req, res) => {
  return res.status(200).json({
    message: "Traffic data fetched",
    data: trafficData
  });
};

// GET /traffic/history
export const getTrafficHistory = (req, res) => {
  const history = [
    { time: "1PM", traffic: 40 },
    { time: "2PM", traffic: 60 },
    { time: "3PM", traffic: 90 },
    { time: "4PM", traffic: 70 },
  ];

  return res.status(200).json({
    message: "Traffic history",
    data: history
  });
};

//  GET /traffic/predict (ML integration)
export const getTrafficPrediction = async (req, res) => {
  try {
    const response = await fetch("http://localhost:8000/run-model", {
      method: "POST"
    });

    const data = await response.json();
    console.log("ML Response:", data);
    return res.status(200).json({
      message: "Prediction generated",
      data: data
    });

  } catch (error) {
    return res.status(500).json({
      message: "ML prediction failed",
      error: error.message
    });
  }
};