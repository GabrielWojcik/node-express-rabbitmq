export async function startOrderWorker(channel) {
  const QUEUE_NAME = "order_worker";
  const EXCHANGE_NAME = "order_events";
  const ROUTING_KEY = "order.created";

  await channel.assertQueue(QUEUE_NAME, { durable: true });
  await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, ROUTING_KEY);

  channel.consume(
    QUEUE_NAME,
    async (msg) => {
      if (!msg) return;

      const order = JSON.parse(msg.content.toString());
      console.log("📦 [OrderWorker] Processando pedido:", order);

      // Simula atualização de estoque / analytics
      await new Promise((r) => setTimeout(r, 1000));
      console.log("✅ [OrderWorker] Pedido processado:", order.userId);

      channel.ack(msg);
    },
    { noAck: false }
  );

  console.log("👂 [OrderWorker] Consumidor iniciado");
}
