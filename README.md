# Multi-Agent Supervisor System

A sophisticated AI-powered personal assistant built with LangGraph that orchestrates multiple specialized agents to handle calendar scheduling, email management, and information retrieval tasks. This project demonstrates enterprise-grade multi-agent systems with human-in-the-loop workflows, advanced tool calling, and persistent memory management.

## 🎯 Project Overview

This project implements a **hierarchical multi-agent architecture** where a central supervisor agent coordinates specialized sub-agents for different domains. The system showcases modern AI agent patterns including:

- **Agent Orchestration**: Supervisor delegates tasks to domain-specific agents
- **Human-in-the-Loop (HITL)**: Critical actions require user approval
- **Tool Integration**: Seamless integration with external APIs and services
- **Memory Persistence**: Conversation state management across sessions
- **Interactive Workflows**: Real-time user interaction and decision making

## 🏗️ Architecture & Design

### Core Components

#### 1. **Supervisor Agent**
- Central orchestrator that analyzes user requests
- Routes tasks to appropriate specialized agents
- Manages overall conversation flow and state
- Handles human-in-the-loop decision routing

#### 2. **Specialized Agents**
- **Calendar Agent**: Handles event scheduling, availability checking, and calendar management
- **Email Agent**: Manages email composition and sending
- **Email Info Agent**: Retrieves and processes email-related information

#### 3. **Tool Ecosystem**
- `create_calendar_event`: Creates calendar events with attendee management
- `send_email`: Sends professional emails with proper formatting
- `get_available_time_slots`: Checks calendar availability
- `get_email_info`: Retrieves contact information from text

#### 4. **Human-in-the-Loop Middleware**
- Intercepts critical actions for user approval
- Supports approve/reject/edit workflows
- Provides detailed action previews
- Maintains security and control over automated actions

### Key Topics Covered

#### 🤖 **Multi-Agent Systems**
- Hierarchical agent architectures
- Agent specialization and delegation
- Inter-agent communication patterns
- Resource allocation and task routing

#### 🔄 **LangGraph & State Management**
- Graph-based workflow orchestration
- Node-based agent execution
- State persistence with MemorySaver
- Thread-based conversation management

#### 🛠️ **Tool Calling & Integration**
- Structured tool definitions with Zod schemas
- API integration patterns
- Error handling and validation
- Tool result processing and formatting

#### 👥 **Human-in-the-Loop Workflows**
- Critical action interception
- User decision interfaces
- Action editing and modification
- Approval workflow management

#### 💾 **Memory & Persistence**
- Conversation state management
- Thread-based session handling
- Checkpoint-based recovery
- Long-term memory patterns

#### 🎨 **Prompt Engineering**
- Specialized agent prompts
- Context-aware instruction design
- Response formatting guidelines
- Error handling in prompts

## 🚀 Industry Applications

### Enterprise Use Cases
- **Corporate Assistant**: Meeting scheduling, email management, contact lookup
- **Customer Service**: Automated ticket routing with human oversight
- **Project Management**: Task delegation and progress tracking
- **Healthcare**: Appointment scheduling with approval workflows
- **Legal/Finance**: Document processing with compliance checks

### Production-Ready Features
- **Scalability**: Modular agent architecture supports easy extension
- **Security**: Human-in-the-loop prevents unauthorized actions
- **Reliability**: State persistence and error recovery
- **Monitoring**: Structured logging and execution tracking
- **Compliance**: Audit trails for all automated actions

## 🛠️ Technology Stack

- **Runtime**: Bun (fast JavaScript/TypeScript runtime)
- **AI Framework**: LangChain + LangGraph
- **LLM**: OpenAI GPT models
- **Validation**: Zod schemas
- **State Management**: LangGraph MemorySaver
- **Type Safety**: TypeScript

## 📦 Installation & Setup

### Prerequisites
- Node.js/Bun runtime
- OpenAI API key
- Basic understanding of AI agents and LangChain

### Quick Start

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd multiagent_supervisor
   bun install
   ```

2. **Configure Environment**
   ```bash
   # Set your OpenAI API key
   export OPENAI_API_KEY="your-api-key-here"
   ```

3. **Run the Application**
   ```bash
   bun run dev
   ```

4. **Interact with the System**
   ```
   Enter your message (or 'bye' to exit): Schedule a meeting with the design team tomorrow at 2pm
   ```

## 💡 Usage Examples

### Calendar Scheduling
```
User: "Schedule a 1-hour meeting with the backend team next Tuesday at 3pm"
System: [Checks availability, proposes event]
Action 1: approve
Action 2: edit
Action 3: reject
User: "1" (approve)
System: ✅ Event scheduled successfully
```

### Email Management
```
User: "Send a reminder to the team about the code review meeting"
System: [Composes and sends email]
Agent Response: Email sent successfully to team@company.com
```

### Information Retrieval
```
User: "Get contact info for the design department"
System: [Retrieves and formats contact information]
Agent Response: Design Team Contacts:
- Raman (raman@gmail.com)
- Utsav (utsav@gmail.com)
```

## 🔧 Configuration

### Agent Customization
- Modify prompts in `prompt/prompt.ts` for different behaviors
- Add new tools by extending the tool definitions
- Configure human-in-the-loop rules per agent

### Model Settings
- Adjust temperature and model parameters in `index.ts`
- Switch between different OpenAI models
- Configure API endpoints and timeouts

## 🏭 Production Deployment

### Docker Deployment
```dockerfile
FROM oven/bun:latest
WORKDIR /app
COPY package.json .
RUN bun install
COPY . .
EXPOSE 3000
CMD ["bun", "run", "index.ts"]
```

### Environment Variables
```bash
OPENAI_API_KEY=your-production-key
NODE_ENV=production
LOG_LEVEL=info
```

### Monitoring & Logging
- Implement structured logging
- Add metrics collection
- Set up error tracking
- Configure health checks

## 📚 Learning Outcomes

This project demonstrates advanced concepts in:

- **AI Agent Design**: Building specialized, composable agents
- **Workflow Orchestration**: Managing complex multi-step processes
- **Human-AI Collaboration**: Designing systems that augment human capabilities
- **API Integration**: Connecting AI systems with external services
- **State Management**: Handling conversation context and persistence
- **Error Handling**: Robust error recovery and user feedback

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all agents work correctly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🔗 Related Resources

- [LangGraph Documentation](https://langchain-ai.github.io/langgraph/)
- [LangChain Agents Guide](https://python.langchain.com/docs/modules/agents/)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [Zod Validation](https://zod.dev/)

---

**Built with ❤️ using modern AI agent frameworks for enterprise-ready applications**
