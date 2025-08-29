const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  // Return the element to allow for future updates, like replacing "Thinking..."
  return msg;
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) {
    return;
  }

  // 1. Add the user's message to the chat box.
  appendMessage('user', userMessage);
  input.value = '';

  // 2. Show a temporary "Thinking..." bot message.
  const thinkingMessage = appendMessage('bot', 'Gemini is thinking...');

  try {
    // 3. Send the user's message as a POST request to /api/chat.
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!response.ok) {
      // Handle HTTP errors (e.g., 404, 500)
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    // 4. Replace the "Thinking..." message with the AI's reply.
    if (data && data.result) {
      thinkingMessage.innerHTML = marked.parse(data.result);
    } else {
      // Handle cases where the response is ok, but there's no result.
      thinkingMessage.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    // 5. If an error occurs, show a user-friendly error message.
    console.error('Failed to get response from server:', error);
    thinkingMessage.textContent = 'Failed to get response from server.';
  }
});
