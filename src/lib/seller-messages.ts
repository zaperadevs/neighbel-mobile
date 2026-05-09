// Seller-Agent messaging types and mock data

export interface SellerAgentMessage {
  id: string;
  listingId: string;
  agentId: string;
  senderId: string; // seller-id or agent-id
  receiverId: string;
  content: string;
  createdAt: Date;
  readAt?: Date;
}

// Mock messages for seller-agent conversations
export const mockSellerAgentMessages: SellerAgentMessage[] = [
  {
    id: "sam-1",
    listingId: "seller-listing-1",
    agentId: "agent-1",
    senderId: "agent-1",
    receiverId: "seller-1",
    content: "Hi! I wanted to update you on the showing scheduled for this weekend. The buyer seemed very interested.",
    createdAt: new Date("2025-01-23T10:00:00"),
  },
  {
    id: "sam-2",
    listingId: "seller-listing-1",
    agentId: "agent-1",
    senderId: "seller-1",
    receiverId: "agent-1",
    content: "That's great to hear! Did they have any specific questions or feedback?",
    createdAt: new Date("2025-01-23T10:30:00"),
  },
  {
    id: "sam-3",
    listingId: "seller-listing-1",
    agentId: "agent-1",
    senderId: "agent-1",
    receiverId: "seller-1",
    content: "They loved the kitchen renovation and the backyard space. Their only concern was about parking availability.",
    createdAt: new Date("2025-01-23T11:00:00"),
  },
];
