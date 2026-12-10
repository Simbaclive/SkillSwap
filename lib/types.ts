export type ListingType = 'offer' | 'request';
export type SwapStatus = 'pending' | 'accepted' | 'declined';

export interface Member {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  bio: string;
  createdAt: string;
}

export interface PublicMember {
  id: string;
  displayName: string;
  bio: string;
  createdAt: string;
}

export interface SkillListing {
  id: string;
  ownerId: string;
  ownerName: string;
  type: ListingType;
  title: string;
  description: string;
  category: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SwapRequest {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  targetListingId: string;
  targetListingTitle: string;
  offeredListingId: string;
  offeredListingTitle: string;
  message: string;
  status: SwapStatus;
  createdAt: string;
  updatedAt: string;
}
