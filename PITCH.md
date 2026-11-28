# Founder pitch and demo run sheet (under 5 minutes)

Personalize the bracketed founder details before recording. Keep the full recording below 5 minutes.

## 0:00–0:45 | Who I am

“Hi, I’m [your name], founder of FixFlow. My background is [your real background]. I built FixFlow for the people who keep buildings running: independent property managers who need repairs to move from a tenant’s message to a completed job without losing track.”

## 0:45–1:15 | Best work

“FixFlow turns Claude requests into structured, editable maintenance tickets. The first version supports three MCP actions, a live board, priorities, due dates, search, and status changes. The demo workspace starts with three example tickets. I won’t present those sample records as customer traction.”

## 1:15–2:15 | Why this business

“Independent managers receive repair details through texts, calls, and email. A missed detail means a slower repair and another follow-up. FixFlow gives the team one durable queue that remains after the conversation ends. Claude understands the request and drafts the ticket, billed through the customer’s Claude plan. FixFlow saves it, lets the manager correct it, and tracks it through completion. Claude alone doesn’t provide this team workflow or a shared operating record.”

## 2:15–4:15 | Demo

1. In Claude, ask: “Create an urgent plumbing ticket for Maple Court unit 204. The kitchen sink is leaking under the cabinet. Ask the team to inspect the drain and stop the leak by December 1.”
2. Show Claude calling `create_work_order` and returning the FixFlow ticket ID.
3. Open the FixFlow board and point out the new ticket, property, urgent priority, and due date.
4. Change the ticket status to “In progress” in FixFlow.
5. Return to Claude and use `list_work_orders` to show the updated live record.

Connect Claude to the public endpoint first: `https://YOUR-HOST/mcp`.

## 4:15–5:00 | Money and growth

“Each customer pays their own hosting share; FixFlow uses no paid AI API. I’d test $39 per month for up to five properties and $99 for up to twenty. I’d find the first 100 customers through local property manager associations, contractor referrals, and direct product demos. At one year, the goal is 100 paying teams and a reliable core workflow. At three years, the goal is to be the maintenance operations layer for small property teams, with integrations driven by what those customers actually need.”

## Before recording

- Replace personal details with accurate facts.
- Deploy the app and connect Claude to its HTTPS MCP endpoint.
- Replace illustrative pricing and goals with your own validated plan.
- Record and share a video link no longer than five minutes.
