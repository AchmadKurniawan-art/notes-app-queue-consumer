require('dotenv').config();

const amqp = require('amqplib');
const Listener = require('./listener');
const NotesService = require('./NotesService');
const MailSender = require('./MailSender');

const init = async () => {
  const rabbitmqServer = process.env.RABBITMQ_SERVER;
  if (!rabbitmqServer) {
    throw new Error('Environment variable RABBITMQ_SERVER is required');
  }

  const notesService = new NotesService();
  const mailSender = new MailSender();
  const listener = new Listener(notesService, mailSender);
  const queueName = 'export:notes';
  const connection = await amqp.connect(rabbitmqServer);
  const channel = await connection.createChannel();

  await channel.assertQueue(queueName, { durable: true });
  await channel.consume(queueName, listener.listen, { noAck: true });

  console.info(`Consumer menunggu pesan pada antrean "${queueName}"`);

  const shutdown = async () => {
    await channel.close();
    await connection.close();
    await notesService.close();
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
};

if (require.main === module) {
  init().catch((error) => {
    console.error('Consumer gagal dijalankan:', error);
    process.exitCode = 1;
  });
}

module.exports = init;
