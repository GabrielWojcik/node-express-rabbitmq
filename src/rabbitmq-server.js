import amqp from "amqplib";

let channel;
const RABBITMQ_URL = "amqp://admin:admin@localhost:5672";
const EXCHANGE_NAME = "order_events";

export async function connectRabbitMQ() {
  try {
    const connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();

    // Cria uma exchange do tipo direct
    await channel.assertExchange(EXCHANGE_NAME, "direct", { durable: true });

    console.log("✅ Conectado ao RabbitMQ e exchange pronta:", EXCHANGE_NAME);
    return channel;
  } catch (error) {
    console.error("❌ Erro ao conectar RabbitMQ:", error);
    throw error;
  }
}

export function getChannel() {
  if (!channel) throw new Error("RabbitMQ não conectado!");
  return channel;
}
