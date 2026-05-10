// rabbitmq utility helper
import amqp, { Channel, ChannelModel, ConsumeMessage } from 'amqplib';

let connection: ChannelModel | null = null;
let channel: Channel | null = null;

// initialize rabbitmq connection and channel
export async function initRabbitMQ(url: string = process.env.RABBITMQ_URL || 'amqp://localhost'): Promise<void> {
  if (!connection) {
    try {
     connection = await amqp.connect(url);
      channel = await connection.createChannel();
      console.log('Connected to RabbitMQ');
    } catch (error) {
      console.error('Failed to connect to RabbitMQ:', error);
      throw error;
    }
  }
}

// publish a message to a specific queue
export async function publishToQueue(queue: string, message: any): Promise<void> {
  if (!channel) {
    throw new Error('RabbitMQ channel not initialized. Call initRabbitMQ first.');
  }
  
  await channel.assertQueue(queue, { durable: true });
  channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true });
}

// consume messages from a specific queue
export async function consumeFromQueue(queue: string, onMessage: (msg: any) => Promise<void>): Promise<void> {
  if (!channel) {
    throw new Error('RabbitMQ channel not initialized. Call initRabbitMQ first.');
  }

  await channel.assertQueue(queue, { durable: true });
  
  channel.consume(queue, async (msg: ConsumeMessage | null) => {
    if (msg) {
      try {
        const content = JSON.parse(msg.content.toString());
        await onMessage(content);
        channel?.ack(msg);
      } catch (error) {
        console.error(`Error processing message from ${queue}:`, error);
        // In production, consider using a Dead Letter Queue (DLQ)
        channel?.nack(msg, false, false);
      }
    }
  });
}

