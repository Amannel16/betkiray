import { api } from "./api";
import { DEFAULT_ROOM_IMAGES, getDefaultImageFor } from "@yegnabet/shared";

export { DEFAULT_ROOM_IMAGES, getDefaultImageFor };

export type RoomImage = {
  id: string;
  url: string;
  description: string | null;
  display_order: number;
};

export type Room = {
  id: string;
  title: string;
  description: string;
  short_description: string;
  shortDescription?: string;
  size: number;
  rooms_count: number;
  rooms?: number;
  bathrooms: number;
  price: number;
  city: string;
  area: string;
  location?: { city: string; area: string };
  facilities: string[];
  is_available: boolean;
  isAvailable?: boolean;
  owner_id: string;
  ownerId?: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  createdAt?: string;
  images?: RoomImage[];
  is_featured?: boolean;
  isFeatured?: boolean;
  boost_expires_at?: string | null;
  boostExpiresAt?: string | null;
  latitude?: number;
  longitude?: number;
};

export type RoomWithContact = Room & {
  ownerName?: string | null;
  ownerPhone?: string | null;
  ownerEmail?: string | null;
  ownerStatus?: string | null;
};

export type ViewingRequest = {
  id: string;
  user_id: string;
  room_id: string;
  requested_date: string;
  requested_time: string;
  message?: string;
  status: "pending" | "accepted" | "rejected" | "rescheduled" | "completed" | "cancelled";
  created_at: string;
  room?: Room;
};

export type Conversation = {
  id: string;
  room_id: string;
  renter_id: string;
  owner_id: string;
  last_message: string | null;
  updated_at: string;
  created_at: string;
  room?: Room;
  renterName?: string;
  ownerName?: string;
};

export type MessageItem = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
};

export type ReportItem = {
  id: string;
  reporter_id: string;
  room_id: string;
  reason: string;
  details?: string;
  status: "pending" | "reviewed" | "dismissed" | "actioned";
  created_at: string;
  room?: Room;
  reporterName?: string;
};

function normalizeRoom(r: any): Room {
  const city = r.location?.city || r.city || "";
  const area = r.location?.area || r.area || "";
  const roomsCount = r.roomsCount ?? r.rooms_count ?? r.rooms ?? 1;
  const shortDesc = r.shortDescription || r.short_description || "";
  const isAvail = r.isAvailable ?? r.is_available ?? true;
  const isFeat = r.isFeatured ?? r.is_featured ?? false;
  const boostExp = r.boostExpiresAt ?? r.boost_expires_at ?? null;
  const ownerId = r.ownerId || r.owner_id || "";
  const createdAt = r.createdAt || r.created_at || new Date().toISOString();

  const rawImages = (r.images || []).map((img: any, idx: number) => ({
    id: img.id || `${r.id}-${idx}`,
    url: img.url,
    description: img.description || null,
    display_order: img.display_order ?? img.displayOrder ?? idx,
  }));

  return {
    id: r.id,
    title: r.title,
    description: r.description || "",
    short_description: shortDesc,
    shortDescription: shortDesc,
    size: Number(r.size) || 0,
    rooms_count: roomsCount,
    rooms: roomsCount,
    bathrooms: Number(r.bathrooms) || 1,
    price: Number(r.price) || 0,
    city,
    area,
    location: { city, area },
    facilities: r.facilities || [],
    is_available: isAvail,
    isAvailable: isAvail,
    owner_id: ownerId,
    ownerId,
    status: r.status || "approved",
    created_at: createdAt,
    createdAt,
    images: rawImages,
    is_featured: isFeat,
    isFeatured: isFeat,
    boost_expires_at: boostExp,
    boostExpiresAt: boostExp,
    latitude: r.latitude ? Number(r.latitude) : undefined,
    longitude: r.longitude ? Number(r.longitude) : undefined,
  };
}

export const getImages = (room: Room) => {
  const imgs = (room.images ?? []).slice().sort((a, b) => a.display_order - b.display_order);
  if (imgs.length) return imgs.map((i) => ({ ...i, url: i.url }));
  return [{ id: `${room.id}-default`, url: getDefaultImageFor(room.rooms_count), description: null, display_order: 0 }];
};

export async function fetchApprovedRooms(): Promise<Room[]> {
  const res = await api.get<{ data: any[] }>("/rooms");
  const rawList = res.data || (res as any).items || [];
  return (rawList as any[]).map(normalizeRoom);
}

export async function fetchRoomById(id: string): Promise<RoomWithContact | null> {
  const res = await api.get<any>(`/rooms/${id}`);
  if (!res.data && !(res as any).id) return null;
  const raw = res.data || res;
  const base = normalizeRoom(raw);
  return {
    ...base,
    ownerName: raw.ownerName || raw.owner?.name || null,
    ownerPhone: raw.ownerPhone || raw.owner?.phone || null,
    ownerEmail: raw.ownerEmail || raw.owner?.email || null,
    ownerStatus: raw.ownerStatus || null,
  };
}

export async function fetchOwnerRooms(_ownerId?: string): Promise<Room[]> {
  const res = await api.get<any[]>("/rooms/owner/me");
  const rawList = res.data || [];
  return rawList.map(normalizeRoom);
}

export async function fetchAllRoomsAdmin(): Promise<Room[]> {
  const res = await api.get<any[]>("/admin/rooms");
  const rawList = res.data || [];
  return rawList.map(normalizeRoom);
}

export async function setRoomStatus(id: string, status: "approved" | "rejected" | "pending") {
  await api.patch(`/admin/rooms/${id}/status`, { status });
}

export async function deleteRoom(id: string): Promise<void> {
  await api.delete(`/rooms/${id}`);
}

export async function toggleMarkAsRented(id: string, isAvailable: boolean) {
  await api.patch(`/rooms/${id}/availability`, { isAvailable });
}

export async function boostRoomListing(id: string, days: number) {
  await api.post("/boosts/apply-credit", { roomId: id, days });
}

export async function createViewingRequest(args: {
  userId: string;
  roomId: string;
  requestedDate: string;
  requestedTime: string;
  message?: string;
}): Promise<void> {
  await api.post("/viewing-requests", {
    roomId: args.roomId,
    requestedDate: args.requestedDate,
    requestedTime: args.requestedTime,
    message: args.message || null,
  });
}

export async function updateViewingRequestStatus(id: string, status: string): Promise<void> {
  await api.patch(`/viewing-requests/${id}/status`, { status });
}

export async function fetchUserViewingRequests(_userId?: string): Promise<ViewingRequest[]> {
  try {
    const res = await api.get<any[]>("/viewing-requests");
    const list = res.data || [];
    return list.map((item: any) => ({
      id: item.id,
      user_id: item.userId || item.user_id,
      room_id: item.roomId || item.room_id,
      requested_date: item.requestedDate || item.requested_date,
      requested_time: item.requestedTime || item.requested_time,
      message: item.message,
      status: item.status,
      created_at: item.createdAt || item.created_at,
      room: item.room ? normalizeRoom(item.room) : undefined,
    }));
  } catch {
    return [];
  }
}

export async function reportPropertyListing(args: {
  userId: string;
  roomId: string;
  reason: string;
  details?: string;
}): Promise<void> {
  await api.post("/reports", {
    roomId: args.roomId,
    reason: args.reason,
    details: args.details || null,
  });
}

export async function fetchAdminReports(): Promise<ReportItem[]> {
  try {
    const res = await api.get<{ items: any[] }>("/reports");
    const rawList = res.data?.items || (res as any).items || [];
    return rawList.map((r: any) => ({
      id: r.id,
      reporter_id: r.reporterId || r.reporter_id,
      room_id: r.roomId || r.room_id,
      reason: r.reason,
      details: r.details,
      status: r.status,
      created_at: r.createdAt || r.created_at,
      room: r.room ? normalizeRoom(r.room) : undefined,
      reporterName: r.reporter?.name,
    }));
  } catch {
    return [];
  }
}

export async function updateReportStatus(id: string, status: string): Promise<void> {
  await api.patch(`/reports/${id}`, { status });
}

// In-App Realtime Conversations & Messages API
export async function fetchOrCreateConversation(args: {
  roomId: string;
  renterId?: string;
  ownerId?: string;
}): Promise<string> {
  const res = await api.post<{ id: string }>("/conversations", {
    roomId: args.roomId,
  });
  if (res.data?.id) return res.data.id;
  throw new Error(res.message || "Failed to create conversation");
}

export async function fetchUserConversations(_userId?: string): Promise<Conversation[]> {
  try {
    const res = await api.get<any[]>("/conversations");
    const list = res.data || [];
    return list.map((c: any) => ({
      id: c.id,
      room_id: c.roomId || c.room_id,
      renter_id: c.renterId || c.renter_id,
      owner_id: c.ownerId || c.owner_id,
      last_message: c.lastMessage || c.last_message || null,
      updated_at: c.updatedAt || c.updated_at,
      created_at: c.createdAt || c.created_at,
      room: c.room ? normalizeRoom(c.room) : undefined,
      renterName: c.renter?.name,
      ownerName: c.owner?.name,
    }));
  } catch {
    return [];
  }
}

export async function fetchMessages(conversationId: string): Promise<MessageItem[]> {
  try {
    const res = await api.get<any[]>(`/conversations/${conversationId}/messages`);
    const list = res.data || [];
    return list.map((m: any) => ({
      id: m.id,
      conversation_id: m.conversationId || m.conversation_id,
      sender_id: m.senderId || m.sender_id,
      content: m.content,
      is_read: m.isRead ?? m.is_read ?? false,
      created_at: m.createdAt || m.created_at,
    }));
  } catch {
    return [];
  }
}

export async function sendMessage(args: {
  conversationId: string;
  senderId?: string;
  content: string;
}): Promise<void> {
  await api.post(`/conversations/${args.conversationId}/messages`, {
    content: args.content,
  });
}
