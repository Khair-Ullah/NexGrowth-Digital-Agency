const { ImapFlow } = require('imapflow');
const Notification = require('../models/Notification');

let polling = false;
let client = null;

const IMAP_CONFIG = {
  host: 'imap.gmail.com',
  port: 993,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  logger: false,
  tls: { rejectUnauthorized: false }
};

function decodeQuoted(str) {
  if (!str) return '';
  try {
    // Handle RFC 2047 encoded words: =?UTF-8?B?...?= or =?UTF-8?Q?...?=
    return str.replace(/=\?([^?]+)\?[BbQq]\?([^?]+)\?=/g, function(match, charset, encoded, offset) {
      if (charset.toUpperCase() === 'UTF-8') {
        if (match.includes('?B?') || match.includes('?b?')) {
          return Buffer.from(encoded, 'base64').toString('utf-8');
        }
        // Q encoding: replace underscores with spaces, decode =XX hex
        return encoded.replace(/_/g, ' ').replace(/=([0-9A-Fa-f]{2})/g, function(m, hex) {
          return String.fromCharCode(parseInt(hex, 16));
        });
      }
      return match;
    });
  } catch (e) {
    return str;
  }
}

function extractFromAddress(envelope) {
  if (!envelope || !envelope.from || !envelope.from.length) return { name: 'Unknown', email: '' };
  const from = envelope.from[0];
  return {
    name: decodeQuoted(from.name) || (from.mailbox + '@' + from.host),
    email: (from.mailbox + '@' + from.host).toLowerCase()
  };
}

async function processMessage(client, uid) {
  try {
    let msg = await client.fetchOne(uid, { envelope, source: true }, { uid: true });
    if (!msg || !msg.envelope) return;

    const { name, email } = extractFromAddress(msg.envelope);
    const subject = decodeQuoted(msg.envelope.subject) || 'No Subject';

    // Skip emails from our own address (outgoing)
    if (email === process.env.EMAIL_USER) return;

    // Check for duplicates by subject+sender+recent timeframe
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
    const duplicate = await Notification.findOne({
      senderEmail: email,
      subject: subject,
      createdAt: { $gte: fiveMinAgo }
    });
    if (duplicate) return;

    // Extract body from source
    let bodyText = '';
    if (msg.source) {
      const sourceStr = Buffer.isBuffer(msg.source) ? msg.source.toString('utf-8') : msg.source;
      // Try to extract text/plain part
      const plainMatch = sourceStr.match(/Content-Type:\s*text\/plain[^]*?\r\n\r\n([^]*?)(?:\r\n--|\r\n\.\r\n|$)/i);
      if (plainMatch) {
        bodyText = plainMatch[1].trim().substring(0, 5000);
      } else {
        // Fallback: get everything after first blank line
        const parts = sourceStr.split(/\r\n\r\n/);
        if (parts.length > 1) {
          bodyText = parts.slice(1).join('\n\n').trim().substring(0, 5000);
        }
      }
    }

    await Notification.create({
      senderName: name,
      senderEmail: email,
      subject: subject,
      body: bodyText
    });

    console.log(`📬 New reply saved from ${email} — "${subject}"`);
  } catch (err) {
    console.error('Error processing IMAP message:', err.message);
  }
}

async function pollInbox() {
  if (polling) return;
  polling = true;

  try {
    client = new ImapFlow(IMAP_CONFIG);
    await client.connect();

    const lock = await client.getMailboxLock('INBOX');
    try {
      // Search for unseen messages
      for await (const message of client.fetch({ unseen: true }, { uid: true })) {
        await processMessage(client, message.uid);
      }
    } finally {
      lock.release();
    }

    await client.logout();
  } catch (err) {
    console.error('IMAP poll error:', err.message);
    if (client) {
      try { await client.logout(); } catch (e) {}
    }
  }

  polling = false;
}

function startEmailPoller(intervalMs) {
  const interval = intervalMs || 60000; // Default: every 60 seconds

  console.log(`📧 Email poller starting — checking every ${interval / 1000}s`);

  // Initial poll after 10 seconds (let server boot)
  setTimeout(() => {
    pollInbox();
  }, 10000);

  // Recurring poll
  setInterval(() => {
    pollInbox();
  }, interval);
}

module.exports = { startEmailPoller, pollInbox };
