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
	return String(value)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}

function getContactEmailTemplate(
	name: string,
	surname: string,
	email: string,
	message: string
): string {
	return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { 
            background: #EAEAEA; 
            color: #121212; 
            font-family: Arial, sans-serif; 
            margin: 0; 
            padding: 20px; 
          }
          .header { 
            background-color: #3B82F6; 
            padding: 10px; 
            text-align: center; 
            color: #EAEAEA; 
          }
          .content { 
            padding: 20px; 
          }
          .footer { 
            text-align: center; 
            font-size: 12px; 
            color: #A8A8A8; 
            margin-top: 20px; 
          }
          .message-box { 
            background: #8B5CF6; 
            padding: 15px; 
            border-radius: 5px; 
            color: #EAEAEA; 
            margin-top: 10px; 
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>New Contact Message</h1>
        </div>
        <div class="content">
          <p><strong>Name:</strong> ${escapeHtmlText(name)} ${escapeHtmlText(surname)}</p>
          <p><strong>Email:</strong> ${escapeHtmlText(email)}</p>
          <p><strong>Message:</strong></p>
          <div class="message-box">
            <p>${escapeHtmlText(message)}</p>
          </div>
        </div>
        <div class="footer">
          <p>This message was sent from your contact form.</p>
        </div>
      </body>
    </html>
  `;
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

	// Generate the HTML email content using the inline template
	const htmlContent = getContactEmailTemplate(
		name.trim(),
		surname.trim(),
		email.trim(),
		message.trim()
	);

	try {
		const result = await resendClient.emails.send({
			from: RESEND_FROM_EMAIL ?? '',
			to: RESEND_TO_EMAIL ?? '',
			subject: 'New Contact Message',
			html: htmlContent,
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
