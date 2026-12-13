export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    try {
      const { text } = await request.json();
      const prompt = `Analyze this text message for relationship, workplace, or scam red flags. Reply ONLY with valid JSON (no markdown) in this exact format: {"score": 85, "title": "Short 3-word Red Flag Type", "analysis": "2 sharp, brutally honest sentences explaining the hidden manipulation or intent.", "reply": "1 witty, confident response the user can send back."} Message: "${text}"`;

      const host = "generativelanguage" + ".googleapis.com";
      const path = "/v1beta/models/gemini-2.5-flash:generateContent?key=";
      const res = await fetch("https://" + host + path + env.GEMINI_API_KEY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });

      const data = await res.json();
      let raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      raw = raw.replace(/```json|```/g, "").trim();

      return new Response(raw, {
        headers: { ...cors, "Content-Type": "application/json" }
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: cors });
    }
  }
};