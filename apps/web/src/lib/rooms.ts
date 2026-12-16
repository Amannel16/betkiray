import { api } from "./api";
import type { Room } from "@/types/room";
import { DEFAULT_ROOM_IMAGES, getDefaultImageFor } from "@yegnabet/shared";

export { DEFAULT_ROOM_IMAGES, getDefaultImageFor };

export interface RoomExtras {
  videoUrl?: string | null;
  isFeatured?: boolean;
  latitude?: number | null;
  longitude?: number | null;
}

export type RoomListItem = Room & RoomExtras;

export interface RoomWithContact extends Room, RoomExtras {
  ownerPhone?: string | null;
  ownerEmail?: string | null;
}

export interface RoomQueryOptions {
  limit?: number;
  cursor?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  facilities?: string[];
  bedrooms?: number;
  search?: string;
}

export const ROOMS_PAGE_SIZE = 24;

export async function fetchApprovedRooms(
  options: RoomQueryOptions = {}
): Promise<{ items: RoomListItem[]; nextCursor: string | null }> {
  try {
    const res = await api.get<{
      success: boolean;
      data: any[];
      nextCursor: string | null;
    }>("/rooms", {
      limit: options.limit ?? ROOMS_PAGE_SIZE,
      cursor: options.cursor,
      city: options.city && options.city !== "any" ? options.city : undefined,
      minPrice: options.minPrice,
      maxPrice: options.maxPrice,
      facilities: options.facilities?.join(","),
      bedrooms: options.bedrooms,
      search: options.search,
    });

    const items: RoomListItem[] = (res.data || []).map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      shortDescription: r.shortDescription,
      images: r.images,
      size: r.size,
      rooms: r.rooms,
      bathrooms: r.bathrooms,
      price: Number(r.price),
      location: r.location,
      facilities: r.facilities ?? [],
      isAvailable: r.isAvailable,
      ownerId: r.ownerId,
      ownerName: r.ownerName,
      status: r.status,
      createdAt: r.createdAt,
      isFeatured: Boolean(r.isFeatured),
      videoUrl: r.videoUrl ?? null,
      latitude: r.latitude ?? null,
      longitude: r.longitude ?? null,
    }));

    return {
      items,
      nextCursor: res.nextCursor,
    };
  } catch (err) {
    console.error("Failed to fetch rooms from API:", err);
    return { items: [], nextCursor: null };
  }
}

export async function fetchRoomById(id: string): Promise<RoomWithContact | null> {
  try {
    const res = await api.get<{ success: boolean; data: any }>(`/rooms/${id}`);
    const r = res.data;
    if (!r) return null;

    return {
      id: r.id,
      title: r.title,
      description: r.description,
      shortDescription: r.shortDescription,
      images: r.images,
      size: r.size,
      rooms: r.rooms,
      bathrooms: r.bathrooms,
      price: Number(r.price),
      location: r.location,
      facilities: r.facilities ?? [],
      isAvailable: r.isAvailable,
      ownerId: r.ownerId,
      ownerName: r.ownerName,
      status: r.status,
      createdAt: r.createdAt,
      isFeatured: Boolean(r.isFeatured),
      videoUrl: r.videoUrl ?? null,
      latitude: r.latitude ?? null,
      longitude: r.longitude ?? null,
      ownerPhone: r.ownerPhone ?? null,
      ownerEmail: r.ownerEmail ?? null,
    };
  } catch (err) {
    console.error(`Failed to fetch room ${id} from API:`, err);
    return null;
  }
}
