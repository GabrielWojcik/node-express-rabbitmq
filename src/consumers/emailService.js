export async function startEmailService(channel) {
  const QUEUE_NAME = "email_service";
  const EXCHANGE_NAME = "order_events";
  const ROUTING_KEY = "order.created";

  await channel.assertQueue(QUEUE_NAME, { durable: true });
  await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, ROUTING_KEY);

  channel.consume(
    QUEUE_NAME,
    async (msg) => {
      if (!msg) return;

      const order = JSON.parse(msg.content.toString());
      console.log(
        "📧 [EmailService] Enviando e-mail para usuário:",
        order.userId
      );

      // Simula envio de e-mail
      await new Promise((r) => setTimeout(r, 1000));
      console.log("✅ [EmailService] E-mail enviado:", order.userId);

      channel.ack(msg);
    },
    { noAck: false }
  );

  console.log("👂 [EmailService] Consumidor iniciado");
}
