/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  username: string;
  displayName: string;
  robux: number;
  tickets: number;
  avatarUrl: string;
  joinDate: string;
  description: string;
  status: string;
  theme: 'light' | 'dark';
  role: 'Member' | 'VIP' | 'Developer' | 'Admin' | 'Owner';
  skinColor: string; // hex color code
  scale: {
    height: number; // 0.8 to 1.2
    width: number;  // 0.8 to 1.2
  };
}

export type AvatarCategory = 'hats' | 'shirts' | 'pants' | 'hair' | 'faces' | 'accessories';

export interface AvatarItem {
  id: string;
  name: string;
  category: AvatarCategory;
  price: number;
  currency: 'robux' | 'tickets';
  imageUrl: string;
  description: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Limited';
  isEquipped?: boolean;
}

export interface Experience {
  id: string;
  name: string;
  title: string;
  creator: string;
  visits: string;
  rating: number; // 0 to 100 percentage
  activePlayers: number;
  description: string;
  thumbnailUrl: string;
  bannerUrl: string;
  genre: string;
  maxPlayers: number;
}

export interface Friend {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  isOnline: boolean;
  activity?: string; // e.g. "Jugando a Blox Blocks"
}

export interface Group {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
  membersCount: number;
  shout?: {
    author: string;
    text: string;
    timestamp: string;
  };
  owner: string;
  isJoined?: boolean;
  wall: GroupWallMessage[];
}

export interface GroupWallMessage {
  id: string;
  author: string;
  avatarUrl: string;
  content: string;
  timestamp: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  type: 'friend_request' | 'message' | 'group_invite' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
}
