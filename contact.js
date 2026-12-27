// Sends the contact form without leaving the page. Without JavaScript the form still posts normally.
{
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const button = form.querySelector('button');
  const address = 'akshatkhurdia@gmail.com';

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    for (const key of ['name', 'email', 'message']) data[key] = data[key].trim();
    if (!data.name || !data.message) {
      status.className = 'bad';
      status.textContent = 'Please fill in your name and a message.';
      form.elements[data.name ? 'message' : 'name'].focus();
      return;
    }
    if (data._honey) return;
    data._subject = `Portfolio message from ${data.name}`;

    button.disabled = true;
    button.textContent = 'Sending…';
    status.className = '';
    status.textContent = 'Sending your message. This can take up to a minute, so please keep this page open.';
    try {
      const response = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
        keepalive: true, // still delivered if they leave the page
        signal: AbortSignal.timeout(120000) // the service often takes about 45 seconds to confirm
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== 'true') throw new Error(result.message);
      form.reset();
      status.className = 'good';
      status.textContent = `Thanks, ${data.name}. Your message has been sent, and I'll reply by email.`;
    } catch (error) {
      if (error.name === 'TimeoutError') {
        // It may well have been delivered, so don't call it a failure or invite a duplicate.
        status.className = '';
        status.textContent = `This is taking longer than usual. Your message has probably been sent, so there's no need to send it again. If you don't hear back, email me at ${address}.`;
        return;
      }
      // Keep what they wrote and offer their own mail app instead.
      const link = document.createElement('a');
      link.href = `mailto:${address}?subject=${encodeURIComponent(data._subject)}&body=${encodeURIComponent(data.message)}`;
      link.textContent = 'Send it from your email app';
      status.className = 'bad';
      status.replaceChildren('Your message could not be sent. ', link, ' instead; your text is still here.');
    } finally {
      button.disabled = false;
      button.textContent = 'Send message';
    }
  });
}
