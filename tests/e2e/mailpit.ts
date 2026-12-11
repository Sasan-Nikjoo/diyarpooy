const MAILPIT_URL = process.env.MAILPIT_URL ?? 'http://127.0.0.1:8025';

type MailpitMessage = {
  ID: string;
  To: Array<{ Address: string }>;
};

type MailpitList = {
  messages: MailpitMessage[];
};

export async function clearMailpit(): Promise<void> {
  const response = await fetch(`${MAILPIT_URL}/api/v1/messages`, { method: 'DELETE' });
  if (!response.ok) {
    throw new Error(`Mailpit cleanup failed with status ${response.status}`);
  }
}

export async function waitForToken(to: string): Promise<string> {
  const deadline = Date.now() + 15_000;
  const normalizedTo = to.toLowerCase();

  while (Date.now() < deadline) {
    const listResponse = await fetch(`${MAILPIT_URL}/api/v1/messages?limit=50`);
    if (listResponse.ok) {
      const list = (await listResponse.json()) as MailpitList;
      const message = list.messages.find((item) =>
        item.To.some((recipient) => recipient.Address.toLowerCase() === normalizedTo),
      );
      if (message) {
        const messageResponse = await fetch(`${MAILPIT_URL}/api/v1/message/${message.ID}`);
        if (messageResponse.ok) {
          const body = (await messageResponse.json()) as { Text?: string; HTML?: string };
          const text = body.Text ?? body.HTML ?? '';
          const match = text.match(/token=([A-Za-z0-9_-]+)/);
          if (match?.[1]) {
            return match[1];
          }
        }
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }

  throw new Error(`No Mailpit token arrived for ${to}`);
}
