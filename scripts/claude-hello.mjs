import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const message = await client.messages.create({
    model: 'claude-haiku-5-5',
    max_tokens: 1024,
    output_config: { effort: 'low'},
    messages: [{role: 'user', content: 'Reply with one short sentence confirming you can hear me.'}]
});

console.log(message.stop_reason, message.usage);
console.log(message.content.filter((block) => block.type === 'text').map((block) => block.text).join(''));