import express from "express";
import { connectRabbitMQ, getChannel } from "./rabbitmq-server.js";
import { startOrderWorker } from "./consumers/orderWorker.js";
import { startEmailService } from "./consumers/emailService.js";
const app = express();
app.use(express.json());

const QUEUE_NAME = "order_created";
const EXCHANGE_NAME = "order_events";

// Inicializa RabbitMQ antes de começar o servidor
connectRabbitMQ().then(() => {
  const channel = getChannel();

  // Inicia consumidores
  startOrderWorker(channel);
  startEmailService(channel);

  // Rota para criar pedido
  app.post("/checkout", async (req, res) => {
    try {
      const { userId, items, total } = req.body;
      console.log("🛍️ Pedido recebido:", { userId, items, total });

      const orderData = { userId, items, total, createdAt: new Date() };
      const routingKey = "order.created";

      // Envia para exchange
      channel.publish(
        EXCHANGE_NAME,
        routingKey,
        Buffer.from(JSON.stringify(orderData))
      );

      return res.json({
        success: true,
        message: "Pedido enviado para processamento!",
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Erro ao processar pedido" });
    }
  });
  // Rota para consumir mensagem
  app.get("/receive", async (req, res) => {
    try {
      const channel = getChannel();
      await channel.assertQueue(QUEUE_NAME, { durable: true });

      channel.consume(
        QUEUE_NAME,
        (msg) => {
          if (msg) {
            console.log("Mensagem recebida:", msg.content.toString());
            channel.ack(msg);
          }
        },
        { noAck: false }
      );

      res.json({ status: "Consumidor iniciado. Confira o console." });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erro ao consumir mensagem" });
    }
  });

  // app.use("/", rabbitmqTestRouter);

  app.listen(3000, () => console.log("Servidor rodando na porta 3000"));
});
