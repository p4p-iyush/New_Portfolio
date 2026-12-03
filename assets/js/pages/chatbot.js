/* ==========================================================================
   Chatbot page — sends questions to the chatbot API and shows replies.
   ========================================================================== */
async function sendMessage() {
  const inputField = document.getElementById("user-input"); // Fixed ID
  let input = inputField.value.trim();
  if (input === "") return;

  addChat("user", input);
  inputField.value = "";

  try {
    const response = await fetch(
      "https://personal-chatbot-vhhq.onrender.com",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: input }),
      }
    );

    if (!response.ok) {
      throw new Error(`Server Error: ${response.statusText}`);
    }

    const data = await response.json();
    addChat("bot", data.response || "I'm here to help!");
  } catch (error) {
    console.error("Error communicating with chatbot:", error);
    addChat("bot", "Sorry, I couldn't process that. Try again.");
  }
}

function addChat(sender, message) {
  const chatBody = document.getElementById("chat-box"); // Fixed ID
  const messageDiv = document.createElement("div");
  messageDiv.classList.add(
    "chat-message",
    sender === "user" ? "user-message" : "bot-message"
  );
  messageDiv.textContent = message;
  chatBody.appendChild(messageDiv);
  chatBody.scrollTop = chatBody.scrollHeight;
}

// Event Listeners
document
  .getElementById("user-input")
  .addEventListener("keypress", function (event) {
    if (event.key === "Enter") sendMessage();
  });

document
  .getElementById("send-btn")
  .addEventListener("click", sendMessage); // Added button click event
