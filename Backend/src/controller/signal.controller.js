let signalState = "red";

// GET /signal/status
export const getSignalStatus = (req, res) => {
  return res.status(200).json({
    message: "Signal status fetched",
    signal: signalState
  });
};

// POST /signal/change
export const changeSignal = (req, res) => {
  const { signal } = req.body;

  if (!["red", "yellow", "green"].includes(signal)) {
    return res.status(400).json({
      message: "Invalid signal value"
    });
  }

  signalState = signal;

  return res.status(200).json({
    message: "Signal updated successfully",
    signal: signalState
  });
};