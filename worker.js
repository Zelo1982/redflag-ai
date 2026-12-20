export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    try {
      const body = await request.json();
      const userText = body.text || body.message || "";
      const isCV = userText.includes("maritime crewing manager");

      const systemPrompt = isCV
        ? 'You are a senior maritime crewing manager. Write a detailed, professional Seafarer CV summary and a Crewing Agency cover email in English. Format clearly with SECTION 1: MARITIME CV SUMMARY and SECTION 2: CREWING AGENCY COVER EMAIL.'
        : 'Analyze the user message for relationship, workplace, or scam red flags. Reply in the same language as the message. Output ONLY valid JSON with no extra text: {"score": 85, "title": "Short 3-word Red Flag Type", "analysis": "2 sharp, brutally honest sentences explaining the hidden manipulation.", "reply": "1 short savage reply to send back."}';

      const response = await env.AI.run("@cf/meta/llama-3.1-8b-instruct-fast", {
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userText }
        ]
      });

      let raw = typeof response.response === "string" ? response.response : JSON.stringify(response.response || {});

      if (isCV) {
        return new Response(JSON.stringify({ analysis: raw }), {
          headers: { ...cors, "Content-Type": "application/json" }
        });
      }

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
