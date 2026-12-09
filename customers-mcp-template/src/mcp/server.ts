import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { CustomerService } from "../application/customer-service.ts";
import { registerListCustomersTool } from "./tools/list-customers.ts";
import { registerGetCustomerTool } from "./tools/get-customer.ts";
import { registerCreateCustomerTool } from "./tools/create-customer.ts";
import { registerUpdateCustomerTool } from "./tools/update-customer.ts";
import { registerDeleteCustomerTool } from "./tools/delete-customer.ts";
import { registerListCustomersPrompt } from "./prompts/list-customers.ts";
import { registerCreateCustomerPrompt } from "./prompts/create-customer.ts";
import { registerGetCustomerPrompt } from "./prompts/get-customer.ts";
import { registerUpdateCustomerPrompt } from "./prompts/update-customer.ts";
import { registerDeleteCustomerPrompt } from "./prompts/delete-customer.ts";
import { registerApiInfoResource } from "./resources/api-info.ts";

const BASE_URL = "http://localhost:9999/v1";
const SERVICE_TOKEN = process.env.SERVICE_TOKEN!
const service = new CustomerService(BASE_URL, SERVICE_TOKEN);

export const server = new McpServer({
    name: "@erickwendel/ew-customers-mcp",
    version: "0.0.1",
});

registerListCustomersTool(server, service);
registerGetCustomerTool(server, service);
registerCreateCustomerTool(server, service);
registerUpdateCustomerTool(server, service);
registerDeleteCustomerTool(server, service);
registerListCustomersPrompt(server);
registerCreateCustomerPrompt(server);
registerGetCustomerPrompt(server);
registerUpdateCustomerPrompt(server);
registerDeleteCustomerPrompt(server);
registerApiInfoResource(server, BASE_URL);
