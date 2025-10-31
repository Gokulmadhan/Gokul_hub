const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const WebSocket = require("ws"); 
const todoRoutes = require("./routes/todoRoutes");

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

let broadcastRaw; 
app.use((req, res, next) => {
  req.io = io;
  req.broadcastRaw = (data) => {
    if (broadcastRaw) broadcastRaw(data);
  };
  next();
});

app.use("/api/todos", todoRoutes);

io.on("connection", (socket) => {
  console.log("⚡ Socket.IO connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("❌ Socket.IO disconnected:", socket.id);
  });
});

const wss = new WebSocket.Server({ server });

wss.on("connection", (ws) => {
  console.log("🌐 Raw WebSocket client connected");
  ws.send(JSON.stringify({ message: "Connected to raw WebSocket" }));

  ws.on("close", () => {
    console.log("❌ Raw WebSocket client disconnected");
  });
});

broadcastRaw = (data) => {
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  });
};

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ Mongo Error:", err));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
