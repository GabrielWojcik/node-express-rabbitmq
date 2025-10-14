export async function startOrderConsumer(channel) {
  const QUEUE_NAME = "order_worker";
  const EXCHANGE_NAME = "order_events";
  const ROUTING_KEY = "order.created";

  // Cria fila e conecta à exchange
  await channel.assertQueue(QUEUE_NAME, { durable: true });
  await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, ROUTING_KEY);

  channel.consume(
    QUEUE_NAME,
    async (msg) => {
      if (!msg) return;

      const order = JSON.parse(msg.content.toString());
      console.log("📦 Novo pedido para processamento:", order);

      // Exemplo: enviar e-mail e atualizar estoque
      await new Promise((r) => setTimeout(r, 1000));
      console.log("✅ Pedido processado:", order.userId);

      channel.ack(msg);
    },
    { noAck: false }
  );

  console.log("👂 Consumidor de pedidos conectado à exchange iniciado...");
}
