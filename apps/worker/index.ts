import { client, type Prisma } from "@repo/db";
import { Kafka } from "kafkajs";
import { Topic } from "@repo/events";
import { sendMail } from "./actions/sendMail";

interface MailActionMetadata extends Prisma.JsonObject {
  to: string;
  body: string;
}

const kafka = new Kafka({
  clientId: "outbox-proccesor",
  brokers: ["localhost:9092"],
});

async function main() {
  const producer = kafka.producer();
  await producer.connect();

  const consumer = kafka.consumer({ groupId: "main-worker" });
  await consumer.connect();
  await consumer.subscribe({
    topic: Topic.TOPIC_NAME,
    fromBeginning: true,
  });

  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ partition, message }) => {
      const commit = () =>
        consumer.commitOffsets([
          {
            topic: Topic.TOPIC_NAME,
            partition,
            offset: (Number(message.offset) + 1).toString(),
          },
        ]);

      console.log({
        partition,
        offset: message.offset,
        value: message.value?.toString(),
      });

      if (!message.value?.toString()) return commit();

      const { zapRunId, stage } = JSON.parse(message.value.toString());

      const zapRunDetails = await client.zapRun.findUnique({
        where: { id: zapRunId },
        include: {
          zap: {
            include: {
              action: { include: { type: true } },
            },
          },
        },
      });

      const currentAction = zapRunDetails?.zap.action.find((a) => a.sortingOrder === stage);
      if (!currentAction) {
        console.error("Current action not found:", { zapRunId, stage });
        return commit();
      }

      if (currentAction.type.name === "email") {
        const to = (currentAction.metadata as MailActionMetadata)?.to;
        const body = (currentAction.metadata as MailActionMetadata)?.body;
        if (typeof to !== "string" || typeof body !== "string") return commit();
        await sendMail({ to, body });
        console.log("Mail sent to:", to);
      }
      if (currentAction.type.name === "solana") {
        const to = (currentAction.metadata as Prisma.JsonObject)?.to;
        const amount = (currentAction.metadata as Prisma.JsonObject)?.amount;
        if (typeof to !== "string" || typeof amount !== "string") return commit();
        // sendSolana({ to, amount })
        console.log("sending Solana");
      }

      const lastStage = (zapRunDetails?.zap.action.length || 1) - 1;
      if (lastStage === stage) {
        console.log("All actions executed for zapRunId:", zapRunId);
        return commit();
      }

      await producer.send({
        topic: Topic.TOPIC_NAME,
        messages: [{ value: JSON.stringify({ zapRunId, stage: stage + 1 }) }],
      });
      await commit();
    },
  });
}

main().catch(console.error);
