import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';

function isValidEmail(email: string): boolean {
	const [local, domain, extra] = email.split('@');
	if (extra !== undefined || !domain || local.length > 64) {
		return false;
	}

	const labels = domain.split('.');
	return (
		/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local) &&
		!local.startsWith('.') &&
		!local.endsWith('.') &&
		!local.includes('..') &&
		labels.length >= 2 &&
		labels.every(label =>
			/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)
		)
	);
}

function isValidField(value: unknown, maxLength: number): value is string {
	return (
		typeof value === 'string' &&
		value.length <= maxLength &&
		value.trim().length > 0
	);
}

function escapeHtmlText(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}

function contactEmailHtml(sender: string, email: string, message: string): string {
	const content = escapeHtmlText(message).replace(/\r\n?|\n/g, '<br>');
	const words = sender.split(' ');
	const initials = (words[0][0] + words[words.length - 1][0]).toUpperCase();
	return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body style="margin:0;background:#f4f6fa;color:#202936;font-family:Arial,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td align="center" style="padding:32px 12px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;text-align:left;background:#ffffff;border:1px solid #dfe5ee;border-radius:12px">
            <tr>
              <td style="padding:24px 28px;border-bottom:1px solid #e6eaf0">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td width="56" valign="top">
                      <div style="width:42px;height:42px;line-height:42px;text-align:center;border-radius:50%;background:#e8efff;color:#1d4ed8;font-size:15px;font-weight:bold">${escapeHtmlText(initials)}</div>
                    </td>
                    <td style="overflow-wrap:anywhere">
                      <strong style="font-size:18px;line-height:24px;color:#162238">${escapeHtmlText(sender)}</strong><br>
                      <a href="mailto:${escapeHtmlText(encodeURIComponent(email))}" style="color:#2456b8;text-decoration:none;font-size:14px;line-height:22px">${escapeHtmlText(email)}</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;font-size:16px;line-height:26px;overflow-wrap:anywhere">${content}</td>
            </tr>
            <tr>
              <td style="padding:16px 28px;border-top:1px solid #e6eaf0;color:#596579;font-size:13px;line-height:20px">
                Sent via <a href="https://bartolot.dev/" style="color:#2456b8;text-decoration:none;font-weight:bold">bartolot.dev</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

// Get credentials from environment variables
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL;
const RESEND_TO_EMAIL = process.env.RESEND_TO_EMAIL;

if (!RESEND_API_KEY || !RESEND_FROM_EMAIL || !RESEND_TO_EMAIL) {
	throw new Error(
		'Missing environment variables: RESEND_API_KEY, RESEND_FROM_EMAIL, or RESEND_TO_EMAIL'
	);
}

// Initialize Resend client
const resendClient = new Resend(RESEND_API_KEY);

export default async function handler(req: VercelRequest, res: VercelResponse) {
	if (req.method !== 'POST') {
		res.setHeader('Allow', ['POST']);
		return res.status(405).json({ error: 'Method not allowed' });
	}

	const body: unknown = req.body;
	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		return res.status(400).json({ error: 'Invalid contact form' });
	}

	const { name, surname, email, message } = body as Record<string, unknown>;
	if (
		!isValidField(name, 100) ||
		!isValidField(surname, 100) ||
		!isValidField(email, 254) ||
		!isValidEmail(email.trim()) ||
		!isValidField(message, 5000)
	) {
		return res.status(400).json({ error: 'Invalid contact form' });
	}

	const sender = `${name} ${surname}`.trim().replace(/\s+/g, ' ');
	const replyTo = email.trim();
	const content = message.trim();

	try {
		const result = await resendClient.emails.send({
			from: RESEND_FROM_EMAIL ?? '',
			to: RESEND_TO_EMAIL ?? '',
			replyTo,
			subject: `Message from ${sender} via bartolot.dev`,
			text: `${content}\n\n-- \n${sender}\n${replyTo}`,
			html: contactEmailHtml(sender, replyTo, content),
		});

		if (result.error || !result.data?.id) {
			return res.status(502).json({ error: 'Failed to send email' });
		}

		return res.status(200).json({ success: true, data: result });
	} catch (error) {
		console.error('Error sending email:', error);
		return res.status(500).json({ error: 'Failed to send email' });
	}
}
