import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { OnlyOfficeClient } from "./client.js";

// Define the server
const server = new Server(
  {
    name: "onlyoffice-mcp",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

let activeClient: OnlyOfficeClient | null = null;

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "connect_document",
        description: "Connect to an ONLYOFFICE document session",
        inputSchema: {
            type: "object",
            properties: {
                docId: { type: "string", description: "The Document ID to connect to" },
                url: { type: "string", description: "The WebSocket URL of the Document Server (defaults to ws://localhost:8080)" }
            },
            required: ["docId"]
        },
      },
      {
        name: "insert_text",
        description: "Insert text into the currently connected document",
        inputSchema: {
            type: "object",
            properties: {
                text: { type: "string", description: "The text to insert" },
                pos: { type: "number", description: "The position to insert text at (defaults to 0)" }
            },
            required: ["text"]
        },
      },
    ],
  };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    if (name === "connect_document") {
        const docId = String(args?.docId);
        const url = args?.url ? String(args.url) : "ws://localhost:8080";

        if (activeClient) {
            activeClient.close();
        }

        activeClient = new OnlyOfficeClient(url, docId);
        try {
            await activeClient.connect();
            return {
                content: [{ type: "text", text: `Connected to document ${docId} at ${url}` }],
            };
        } catch (err) {
            return {
                isError: true,
                content: [{ type: "text", text: `Failed to connect: ${err}` }],
            };
        }
    }

    if (name === "insert_text") {
        if (!activeClient) {
            return {
                isError: true,
                content: [{ type: "text", text: "No active document session. Please connect first." }],
            };
        }

        const text = String(args?.text);
        const pos = Number(args?.pos ?? 0);

        try {
            activeClient.insertText(text, pos);
            return {
                content: [{ type: "text", text: `Inserted "${text}" at position ${pos}` }],
            };
        } catch (err) {
            return {
                isError: true,
                content: [{ type: "text", text: `Failed to insert text: ${err}` }],
            };
        }
    }

    throw new Error(`Unknown tool: ${name}`);
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("ONLYOFFICE MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
