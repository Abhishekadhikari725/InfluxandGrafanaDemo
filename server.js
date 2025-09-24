import express from 'express';
import { InfluxDB, Point } from '@influxdata/influxdb-client';

const app = express();
const PORT = 4000;

// InfluxDB setup
const client = new InfluxDB({ 
  url: process.env.INFLUX_HOST, 
  token: process.env.INFLUX_TOKEN 
});

// Home route
app.get('/', (req, res) => {
  res.json({
    message: 'IoT Sensor Data Simulator',
    endpoints: {
      write: 'GET /write - Generate and store sensor data',
      status: 'GET /status - Check system status'
    }
  });
});

// Write sensor data
app.get('/write', async (req, res) => {
  const writeApi = client.getWriteApi(process.env.INFLUX_ORG, process.env.INFLUX_BUCKET);
  
  // Simulate realistic sensor data
  const temperature = Math.round((Math.random() * 25 + 15) * 10) / 10; // 15-40°C
  const humidity = Math.round((Math.random() * 40 + 30) * 10) / 10;    // 30-70%
  const timestamp = new Date();

  const point = new Point('sensors')
    .floatField('temperature', temperature)
    .floatField('humidity', humidity)
    .tag('device', 'demo-sensor-01')
    .tag('location', 'Helsinki');

  try {
    writeApi.writePoint(point);
    await writeApi.close();
    
    res.json({ 
      success: true,
      message: `Data written successfully!`,
      data: { temperature, humidity, timestamp },
      tip: "Check your Grafana dashboard!"
    });
  } catch (error) {
    res.json({ 
      success: false, 
      error: error.message,
      help: "Check your .env file configuration"
    });
  }
});

// System status
app.get('/status', (req, res) => {
  res.json({
    server: 'Running',
    timestamp: new Date(),
    influxdb: process.env.INFLUX_HOST ? 'Configured' : 'Not configured'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Write data: http://localhost:${PORT}/write`);
  console.log(`Status: http://localhost:${PORT}/status`);
});