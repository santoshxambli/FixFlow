# FixFlow

FixFlow is a maintenance work order board for small property management teams. Claude turns a natural language repair request into an organized ticket through MCP; staff triage, schedule, and close tickets in the live board. The app contains no AI calls, keys, or model dependencies.

## Run

Requires Node.js 18 or newer. From this folder:

```sh
npm start
```

Open http://localhost:3000. Work orders are stored in `data/work-orders.json`.

## Connect Claude

Expose the app through an HTTPS host that Claude can reach, then add `https://YOUR-HOST/mcp` as a remote MCP server using Claude's custom connector settings. The server supports MCP Streamable HTTP JSON-RPC and exposes `create_work_order`, `list_work_orders`, and `update_work_order`. Allow access to `/mcp` and `/api/orders`; durable storage must be mounted at `data/` (or set `DATA_FILE`).

Example prompt: “Create an urgent plumbing ticket for Maple Court unit 204. The kitchen sink is leaking under the cabinet. Ask the team to inspect the drain and stop the leak by December 1.”

## Product notes

- Small teams with recurring residential maintenance needs are the target customer.
- Value is the live queue, shared status, ownership, and durable record after the Claude chat ends.
- Illustrative pricing: $39/property/month for up to 5 properties; $99/month for up to 20.
- First customers: local property manager groups, facilities contractors, and direct demos to independent landlords.
- No login or tenant isolation is implemented in this prototype. Before handling customer data on a public deployment, add accounts, access controls, HTTPS, backups, and per-workspace data isolation.
