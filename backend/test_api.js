async function testChat() {
  try {
    const response = await fetch("http://localhost:5001/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Tóm tắt tình hình Highlands Coffee hôm nay" })
    });
    const data = await response.json();
    console.log("AI Response:", data.answer);
  } catch (error) {
    console.error("Error:", error.message);
  }
}

testChat();
