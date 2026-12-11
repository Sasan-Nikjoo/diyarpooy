const MAILPIT_URL = process.env.MAILPIT_URL ?? 'http://127.0.0.1:8025';

type MailpitMessage = {
  ID: string;
  To: Array<{ Address: string }>;
  Subject: string;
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

export async function waitForMessage(to: string): Promise<{ id: string; text: string }> {
  const deadline = Date.now() + 10_000;
  const normalizedTo = to.toLowerCase();

  while (Date.now() < deadline) {
    const listResponse = await fetch(`${MAILPIT_URL}/api/v1/messages?limit=50`);
    if (!listResponse.ok) {
      throw new Error(`Mailpit list failed with status ${listResponse.status}`);
    }
    const list = (await listResponse.json()) as MailpitList;
    const message = list.messages.find((item) =>
      item.To.some((recipient) => recipient.Address.toLowerCase() === normalizedTo),
    );

    if (message) {
      const messageResponse = await fetch(`${MAILPIT_URL}/api/v1/message/${message.ID}`);
      if (!messageResponse.ok) {
        throw new Error(`Mailpit message failed with status ${messageResponse.status}`);
      }
      const body = (await messageResponse.json()) as { Text?: string; HTML?: string };
      return { id: message.ID, text: body.Text ?? body.HTML ?? '' };
    }

    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  throw new Error(`No Mailpit message arrived for ${to}`);
}

export function extractToken(text: string): string {
  const match = text.match(/token=([A-Za-z0-9_-]+)/);
  if (!match?.[1]) {
    throw new Error('No token found in mail text');
  }
  return match[1];
}
