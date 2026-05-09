import type { Agent, Listing } from "./types";

export interface DiscoverAgent {
  id: string;
  name: string;
  avatar?: string;
  serviceAreas: string[];
  license_status: string;
}

export interface DiscoverListing extends Listing {
  agentName?: string;
}

export function rankAgentResults(agents: Agent[], query: string): Agent[] {
  const queryLower = query.toLowerCase();

  const scoredAgents = agents.map((agent) => {
    const nameLower = agent.name.toLowerCase();
    const nameParts = nameLower.split(/\s+/);

    let matchTier = 2;

    if (nameLower === queryLower) {
      matchTier = 0;
    } else if (nameParts.some((part) => part.startsWith(queryLower))) {
      matchTier = 1;
    }

    return { agent, matchTier };
  });

  scoredAgents.sort((a, b) => {
    if (a.matchTier !== b.matchTier) {
      return a.matchTier - b.matchTier;
    }

    const aName = a.agent.name;
    const bName = b.agent.name;
    const aParts = aName.split(/\s+/);
    const bParts = bName.split(/\s+/);
    const aLast = aParts[aParts.length - 1] || "";
    const bLast = bParts[bParts.length - 1] || "";

    if (aLast.toLowerCase() !== bLast.toLowerCase()) {
      return aLast.toLowerCase().localeCompare(bLast.toLowerCase());
    }

    return aName.toLowerCase().localeCompare(bName.toLowerCase());
  });

  return scoredAgents.map(({ agent }) => agent);
}

export function searchAgentsFromMock(mockAgents: Agent[], debouncedQuery: string): DiscoverAgent[] {
  if (debouncedQuery.length < 2) {
    return [];
  }

  const queryTokens = debouncedQuery.split(/\s+/).filter(Boolean);

  const matchingAgents = mockAgents.filter((agent) => {
    const nameLower = agent.name.toLowerCase();
    return queryTokens.every((token) => nameLower.includes(token));
  });

  const rankedAgents = rankAgentResults(matchingAgents, debouncedQuery);

  return rankedAgents.slice(0, 10).map((agent) => ({
    id: agent.id,
    name: agent.name,
    avatar: agent.avatar,
    serviceAreas: agent.areasServed || [],
    license_status: "unverified",
  }));
}

export function searchListingsFromMock(
  mockListings: Listing[],
  debouncedQuery: string,
  getAgentById: (id: string) => Agent | undefined,
): DiscoverListing[] {
  const searchLower = debouncedQuery;

  return mockListings
    .filter((listing) => {
      if (!searchLower) return true;

      return (
        listing.address.toLowerCase().includes(searchLower) ||
        listing.city.toLowerCase().includes(searchLower) ||
        listing.description.toLowerCase().includes(searchLower)
      );
    })
    .map((listing) => {
      const agent = getAgentById(listing.agentId);
      return {
        ...listing,
        agentName: agent?.name,
      };
    });
}
