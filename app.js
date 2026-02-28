require("dotenv").config();
const API_Endpoint =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
const API_KEY = process.env.API_KEY;

const formElem = {
  input: document.querySelector("#userInput"),
  submitBtn: document.querySelector("#submitBtn"),
};

const ShowAnswer = document.querySelector("#showAnswer");

formElem.submitBtn.addEventListener("click", async (e) => {

  if (!formElem.input.value.trim()) return;
  formElem.submitBtn.classList.add("disabled");
  ShowAnswer.innerHTML = "Wait! Your answer is cooking...";

  const question = `What is ${formElem.input.value.trim()}. Give the answer in simple and it can understand easily.`;

  try {

    const response = await callGeminiAPI(question);

    if (response.error) {
      ShowAnswer.innerHTML = `Failed to get response. ${response.error.message}`;
      formElem.submitBtn.classList.remove("disabled");
      return;
    }

    const data = response?.candidates?.[0]?.content?.parts?.[0]?.text;
    console.log(response.candidates[0].content.parts[0].text);

    if (!data) {
      ShowAnswer.innerHTML = "Invalid response format.";
      formElem.submitBtn.classList.remove("disabled");
      return;
    }

    ShowAnswer.innerHTML = `${data
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>")}`;

  } catch (error) {
    ShowAnswer.innerHTML = "Something went wrong.";

  } finally {
    formElem.input.value = "";
    formElem.submitBtn.classList.remove("disabled");
  }
});


const callGeminiAPI = async (question) => {
  const url = `${API_Endpoint}?key=${API_KEY}`;
  const payload = {
    contents: [
      {
        parts: [
          {
            text: question,
          },
        ],
      },
    ],
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log(data);
    return data;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
  }
};
