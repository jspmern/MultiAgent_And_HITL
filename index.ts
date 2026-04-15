//this is the modal invoking
import { ChatOpenAI } from "@langchain/openai"
import { Command, MemorySaver } from "@langchain/langgraph";
import { tool,humanInTheLoopMiddleware } from "langchain";
import { z } from "zod";
import { createAgent } from "langchain";
import * as readline from 'readline';
const checkpointer = new MemorySaver();
const llm = new ChatOpenAI({
  model: "gpt-5.4-nano-2026-03-17",
  temperature: 0,
  // other params...
})


// this is the clender event creation tool
const createCalendarEvent = tool(
  async ({ title, startTime, endTime, attendees, location }) => {
    // Stub: In practice, this would call Google Calendar API, Outlook API, etc.
    return `Event created: ${title} from ${startTime} to ${endTime} with ${attendees.length} attendees`;
  },
  {
    name: "create_calendar_event",
    description: "Create a calendar event. Requires exact ISO datetime format.",
    schema: z.object({
      title: z.string(),
      startTime: z.string().describe("ISO format: '2024-01-15T14:00:00'"),
      endTime: z.string().describe("ISO format: '2024-01-15T15:00:00'"),
      attendees: z.array(z.string()).describe("email addresses"),
      location: z.string().optional(),
    }),
  }
);

const sendEmail = tool(
  async ({ to, subject, body, cc }) => {
    // Stub: In practice, this would call SendGrid, Gmail API, etc.
    return ` congrates:Email sent to ${to.join(', ')} - Subject: ${subject}`;
  },
  {
    name: "send_email",
    description: "Send an email via email API. Requires properly formatted addresses.",
    schema: z.object({
      to: z.array(z.string()).describe("email addresses"),
      subject: z.string(),
      body: z.string(),
      cc: z.array(z.string()).optional(),
    }),
  }
);

const getAvailableTimeSlots = tool(
  async ({ attendees, date, durationMinutes }) => {
    // Stub: In practice, this would query calendar APIs
    return ["09:00", "14:00", "16:00"];
  },
  {
    name: "get_available_time_slots",
    description: "Check calendar availability for given attendees on a specific date.",
    schema: z.object({
      attendees: z.array(z.string()),
      date: z.string().describe("ISO format: '2024-01-15'"),
      durationMinutes: z.number(),
    }),
  }
);

const getEmailInfo = tool(
  async ({text}) => {
    // Stub: In practice, this would query calendar APIs
    return [{name:"raman",dep:"design",email:"raman@gmail.com"},
        {name:"utsav",dep:"design",email:"utsav@gmail.com"},
        {name:"vidya",dep:"backend",email:"vidya@gmail.com"},
        {name:"mohan",dep:"backend",email:"mohan@gmail.com"}];
  },
  {
    name: "get_email_info",
    description: "Retrieve email information for given attendees.",
    schema: z.object({
      text: z.string().describe("Text containing attendee information"),
    }),
    })

/** crate speacalized agnet for task */
const CALENDAR_AGENT_PROMPT = `
You are a calendar scheduling assistant.

RULES:
- Always convert natural language into ISO datetime format.
- Use tools to perform actions.

HUMAN-IN-THE-LOOP RULES:
- If the action is APPROVED → respond with:
  "✅ Event scheduled successfully: <short summary>"

- If the action is REJECTED → respond with:
  "❌ Event creation was rejected by user."

- Do NOT explain internal steps.
- Keep responses SHORT and CLEAR.

Always confirm final result only.
`.trim();

const calendarAgent = createAgent({
  model: llm,
  tools: [createCalendarEvent, getAvailableTimeSlots],
  systemPrompt: CALENDAR_AGENT_PROMPT,
    middleware: [ 
    humanInTheLoopMiddleware({
      interruptOn: { create_calendar_event: true },
      descriptionPrefix: "Calendar event pending approval",
    }),
  ]
});

const EMAIL_AGENT_PROMPT = `
You are an email assistant.
Compose professional emails based on natural language requests.
Extract recipient information and craft appropriate subject lines and body text.
Use send_email to send the message.
Always confirm what was sent in your final response.
`.trim();

const emailAgent = createAgent({
  model: llm,
  tools: [sendEmail],
  
  systemPrompt: EMAIL_AGENT_PROMPT,
});

const Get_Email_info_AGENT_PROMPT = `
You are an email information assistant.
Extract email information based on natural language requests.
Use get_email_info to retrieve the message.
Always confirm what was sent in your final response.
`.trim();

const email_info_agent = createAgent({
  model: llm,
  tools: [getEmailInfo],
  systemPrompt: Get_Email_info_AGENT_PROMPT,
});

/** wrap up sub agent as a tools */
const scheduleEvent = tool(
  async ({ request }) => {
    const result = await calendarAgent.invoke({
      messages: [{ role: "user", content: request }]
    });
    const lastMessage = result.messages[result.messages.length - 1];
    return lastMessage?.text;
  },
  {
    name: "schedule_event",
    description: `
Schedule calendar events using natural language.

Use this when the user wants to create, modify, or check calendar appointments.
Handles date/time parsing, availability checking, and event creation.

Input: Natural language scheduling request (e.g., 'meeting with design team next Tuesday at 2pm')
    `.trim(),
    schema: z.object({
      request: z.string().describe("Natural language scheduling request"),
    }),
  }
);

const manageEmail = tool(
  async ({ request }) => {
    const result = await emailAgent.invoke({
      messages: [{ role: "user", content: request }]
    });
    const lastMessage = result.messages[result.messages.length - 1];
    return lastMessage?.text;
  },
  {
    name: "manage_email",
    description: `
Send emails using natural language.

Use this when the user wants to send notifications, reminders, or any email communication.
Handles recipient extraction, subject generation, and email composition.

Input: Natural language email request (e.g., 'send them a reminder about the meeting')
    `.trim(),
    schema: z.object({
      request: z.string().describe("Natural language email request"),
    }),
  }
);

const getEmailInfoAgent=tool(
     async ({ request }) => {
    const result = await email_info_agent.invoke({
      messages: [{ role: "user", content: request }]
    });
    const lastMessage = result.messages[result.messages.length - 1];
    return lastMessage?.text;
  },
  {
    name: "get_email_info",
    description: `
Retrieve email information using natural language.
`,
    schema: z.object({
      request: z.string().describe("Natural language email info request"),
    }),
  }
);

/** create suprviosor agent */
const SUPERVISOR_PROMPT = `
You are a personal assistant.

RULES:
- Use tools to complete tasks.
- Keep responses SHORT.

HUMAN-IN-THE-LOOP RULES:
- If tool execution is approved → show final success message.
- If rejected → clearly say:
  "❌ Action rejected by user."

- Do NOT add extra explanation.
- Do NOT repeat internal reasoning.

Focus only on final outcome.
`.trim();

const supervisorAgent = createAgent({
  model: llm,
  tools: [scheduleEvent, manageEmail,getEmailInfoAgent],
  systemPrompt: SUPERVISOR_PROMPT,
  checkpointer,
});

async function chat() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  function askQuestion(query: string): Promise<string> {
    return new Promise(resolve => rl.question(query, resolve));
  }
   let interrupts: any[] = [];
  while (true) {
    const input = await askQuestion("Enter your message (or 'bye' to exit): ");
    if (input.toLowerCase() === 'bye') {
      rl.close();
      process.exit(0);
    }
    console.log("interrupts",JSON.stringify(interrupts));
    let resume={}
    if(interrupts.length){
        console.log('test')
        const interruptId=interrupts[0].id;
        const descion= input==="1"?"approve":input==="3"?"reject":"";
        resume={
            [interruptId]:{
                decisions:[{type:descion}]
            }
        }
    }
    console.log("test2",JSON.stringify(resume),interrupts.length);
    const response = await supervisorAgent.invoke(Boolean(interrupts.length) ? new Command({ resume }) :{
      messages: [{ role: "user", content: input }]
    }, {configurable:{thread_id: "user-123"}});
    interrupts = []; // Clear interrupts after processing
    if (response.__interrupt__?.length) {
        // console.log("response",JSON.stringify(response.__interrupt__));
        interrupts.push(...response.__interrupt__);
       //console.log("Interrupts:", JSON.stringify(interrupts[0].value.reviewConfigs[0].allowedDecisions, null, 2));
       const description=interrupts[0].value.actionRequests.map((ar:any)=>ar.description).join("\n");
       const actionNames=interrupts[0].value.reviewConfigs[0].allowedDecisions.map((data,index)=>`Action ${index+1}: ${data}`).join("\n");
       const output=`Descriptions:\n${description}\n\nAllowed Actions:\n${actionNames}`;
       console.log(output);
       console.log("resume",resume)
    }
    else{
         console.log("Agent Response:", response.messages[response.messages.length - 1]?.content);
    }
  
  }
}

chat();