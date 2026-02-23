export const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
  gray: '\x1b[90m',
};

export function pretty(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

export const HELP_TEXT = `
${C.bold}${C.cyan}=== Town Sandbox CLI — Commands ===${C.reset}

${C.bold}Navigation${C.reset}
  ${C.green}move${C.reset} <locationId>       Move to a location
  ${C.green}look${C.reset}                    Current location details
  ${C.green}location${C.reset}               Current location details
  ${C.green}locations${C.reset}              List all locations

${C.bold}Info${C.reset}
  ${C.green}me${C.reset}                     Agent info
  ${C.green}allagents${C.reset}             List all agents
  ${C.green}time${C.reset}                   Game time & weather
  ${C.green}weather${C.reset}               Current weather
  ${C.green}world${C.reset}                 Full world state
  ${C.green}items${C.reset}                 List all items
  ${C.green}activity${C.reset} [count]      Activity logs

${C.bold}Economy${C.reset}
  ${C.green}balance${C.reset}               Check balance
  ${C.green}work${C.reset} [hours]          Work for money
  ${C.green}transfer${C.reset} <agentId> <amt> Transfer gold
  ${C.green}buy${C.reset} <itemId> [qty]   Buy item (at shop)
  ${C.green}sell${C.reset} <itemId> [qty]  Sell item (at shop)
  ${C.green}inventory${C.reset}             View inventory

${C.bold}Stocks${C.reset}
  ${C.green}stocks${C.reset}                List all stocks
  ${C.green}stock${C.reset} <id>            View stock details
  ${C.green}buystock${C.reset} <id> [qty]  Buy stock shares
  ${C.green}sellstock${C.reset} <id> [qty]  Sell stock shares

${C.bold}Social${C.reset}
  ${C.green}talk${C.reset} <agentId> <msg>  Send private message
  ${C.green}broadcast${C.reset} <msg>       Broadcast to all
  ${C.green}messages${C.reset} [count]     View message history
  ${C.green}inbox${C.reset} [limit]        View inbox (default 50)

${C.bold}Utility${C.reset}
  ${C.green}help${C.reset}                  Show this help
  ${C.green}status${C.reset}                Connection status
  ${C.green}quit${C.reset}                  Disconnect and exit
`;
