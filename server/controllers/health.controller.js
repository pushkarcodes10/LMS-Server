import { getDBStatus } from "../database/db.js";

export const checkHealth = async (req, res) => {
  try {
    const dbStatus = getDBStatus();

    const healthStatus = {
      status: dbStatus.isConnected ? "OK" : "ERROR",

      timeStamp: new Date().toISOString(),

      services: {
        database: {
          status: dbStatus.isConnected ? "healthy" : "unhealthy",

          details: {
            ...dbStatus,
            readyState: getReadyStateText(dbStatus.readyState),
          },
        },

        server: {
          status: "healthy",
          uptime: process.uptime(),
          memoryUsage: process.memoryUsage(),
        },
      },
    };

    const httpStatus = dbStatus.isConnected ? 200 : 503;

    return res.status(httpStatus).json(healthStatus);
  } catch (error) {
    console.error("Health Check Failed:", error);

    return res.status(500).json({
      status: "ERROR",
      timeStamp: new Date().toISOString(),
      error: error.message,
    });
  }
};

function getReadyStateText(state) {
  switch (state) {
    case 0:
      return "disconnected";

    case 1:
      return "connected";

    case 2:
      return "connecting";

    case 3:
      return "disconnecting";

    default:
      return "unknown";
  }
}