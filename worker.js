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
      const response = await env.AI.run("@cf/meta/llama-3.1-8b-instruct-fast", {
        messages: [
          {
            role: "system",
            content: 'Analyze the user message for relationship, workplace, or scam red flags. Reply in the same language as the message. Output ONLY valid JSON with no extra text: {"score": 85, "title": "Short 3-word Red Flag Type", "analysis": "2 sharp, brutally honest sentences explaining the hidden manipulation or intent.", "reply": "1 witty, confident response the user can send back."}'
          },
          { role: "user", content: text }
        ]
      });

      let raw = typeof response.response === "string" ? response.response : JSON.stringify(response.response || {});
      const match = raw.match(/\{[\s\S]*\}/);
      const clean = match ? match[0] : "{}";

      return new Response(clean, {
        headers: { ...cors, "Content-Type": "application/json" }
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: cors });
    }
  }
};