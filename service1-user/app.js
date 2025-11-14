const http = require("http");
const express = require("express");
const mongo = require("mongoose");
const path = require("path");
const axios = require("axios");
const db = require("./config/dbconnection.json");
mongo
  .connect(db.url)
  .then(console.log("database connected"))
  .catch((err) => {
    console.log(err);
  });
const testRouter = require("./routes/test");
//var debug = require('debug')('servicedecouverte:server');
const app = express();

const serviceName = "MonMicroservice-User";
const discoveryServerUrl = "http://localhost:4000/register";

// Fonction pour s'enregistrer auprès du serveur de découverte
const registerService = async () => {
  try {
    await axios.post(discoveryServerUrl, {
      name: "service1-user",
      address: "http://localhost",
      port: 3000,
    });
    console.log(
      `${serviceName} enregistré avec succès auprès du serveur de découverte.`
    );
  } catch (error) {
    console.error("Erreur lors de l'enregistrement :", error.message);
  }
};
// Enregistrement du service au démarrage de l'application
registerService();

app.use(express.json());
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "twig");

app.use("/test", testRouter);

// Endpoint de base pour le microservice
app.get("/", (req, res) => {
  res.send(`Bienvenue dans ${serviceName}`);
});

const server = http.createServer(app, console.log("server run"));
const io = require("socket.io")(server);
io.on("connection", (socket) => {
  socket.emit("msg", "user connected");

  socket.on("send", (data) => {
    io.emit("send", data);
  });

  socket.on("disconnect", () => {
    io.emit("msg", "user disconnect");
  });
});
server.listen(3000);
