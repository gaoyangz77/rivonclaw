import { describe, expect, it } from "vitest";
import { apiUrl, apiWebSocketUrl, type PageLocation } from "./web-api-origin.js";

function page(url: string): PageLocation {
  const { protocol, hostname, host } = new URL(url);
  return { protocol, hostname, host };
}

describe("API origin of the browser build", () => {
  it.each([
    ["https://app.tkcopilot.com/commerce/shops", "https://api.tkcopilot.com/api/graphql", "wss://api.tkcopilot.com/api/graphql"],
    ["https://dev.tkcopilot.com/", "https://api.tkcopilot.com/api/graphql", "wss://api.tkcopilot.com/api/graphql"],
    ["https://APP.example.co.uk/x", "https://api.example.co.uk/api/graphql", "wss://api.example.co.uk/api/graphql"],
  ])("the Panel on %s calls the API host", (url, http, ws) => {
    expect(apiUrl("/api/graphql", page(url))).toBe(http);
    expect(apiWebSocketUrl("/api/graphql", page(url))).toBe(ws);
  });

  it.each([
    ["https://stg.tkcopilot.com/", "wss://stg.tkcopilot.com/api/graphql"],
    ["https://myapp.tkcopilot.com/", "wss://myapp.tkcopilot.com/api/graphql"],
    ["http://localhost:5391/", "ws://localhost:5391/api/graphql"],
    ["http://app.localhost:5391/", "ws://app.localhost:5391/api/graphql"],
  ])("the Panel on %s keeps calling its own origin", (url, ws) => {
    expect(apiUrl("/api/graphql", page(url))).toBe("/api/graphql");
    expect(apiWebSocketUrl("/api/graphql", page(url))).toBe(ws);
  });
});
