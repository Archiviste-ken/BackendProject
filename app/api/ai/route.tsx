// This route calls Groq's OpenAI-compatible chat completions endpoint.
// Requires: GROQ_API_KEY and GROQ_MODEL in env.


export async function POST(req) {
const body = await req.json();
const userPrompt = body.prompt || `Give short habit-improvement suggestions and a friendly message based on: ${body.context || ''}`;


const systemMessage = {
role: 'system',
content: 'You are a friendly assistant that gives short, actionable habit-improvement suggestions. Return plain text.'
};


const userMessage = { role: 'user', content: userPrompt };


if (!process.env.GROQ_API_KEY || !process.env.GROQ_MODEL) {
return new Response(JSON.stringify({ error: 'GROQ_API_KEY or GROQ_MODEL not set' }), { status: 500 });
}


const payload = {
model: process.env.GROQ_MODEL,
messages: [systemMessage, userMessage],
max_tokens: 300
};


try {
const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
},
body: JSON.stringify(payload)
});


const data = await resp.json();


if (!resp.ok) {
return new Response(JSON.stringify({ error: data }), { status: resp.status });
}


// Groq's OpenAI-compatible response contains choices[0].message.content
const message = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || data.text || JSON.stringify(data);


return new Response(JSON.stringify({ message }), { status: 200 });
} catch (err) {
return new Response(JSON.stringify({ error: err.message }), { status: 500 });
}
}