
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const chatBox = document.getElementById("chatBox");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");

let history = [];
let welcome = chatBox.innerHTML;

function addMessage(text, type) {
  const message = document.createElement("div");
  message.className = `message ${type}`;
  message.textContent = text;
  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;
  return message;
}

async function sendMessage(text) {
  const message = text.trim();

  if (!message || sendBtn.disabled) return;

  if (history.length === 0) {
    chatBox.innerHTML = "";
  }

  addMessage(message, "user");

  const previousHistory = [...history];

  history.push({
    role: "user",
    text: message
  });

  messageInput.value = "";
  sendBtn.disabled = true;

  const loading = addMessage("AI is thinking...", "loading");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message,
        history: previousHistory
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Something went wrong.");
    }

    loading.remove();

    addMessage(data.reply, "bot");

    history.push({
      role: "model",
      text: data.reply
    });

  } catch (error) {
    loading.remove();
    addMessage(error.message, "bot");
    history = previousHistory;
  } finally {
    sendBtn.disabled = false;
    messageInput.focus();
  }
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(messageInput.value);
});

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    sendMessage(button.textContent);
  });
});

clearBtn.addEventListener("click", () => {
  history = [];
  chatBox.innerHTML = welcome;
});
