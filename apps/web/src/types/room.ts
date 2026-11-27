export interface RoomImage {
  id: string;
  url: string;
  description: string;
}

export interface Room {
  id: string;
  title: string;
  description: string;
  shortDescription: string;
  images: RoomImage[];
  size: number; // in square meters
  rooms: number;
  bathrooms: number;
  price: number; // monthly rent
  location: {
    city: string;
    area: string;
  };
  facilities: string[];
  isAvailable: boolean;
  ownerId: string;
  ownerName: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'owner' | 'renter';
  status: 'pending' | 'approved' | 'rejected';
  avatar?: string;
  phone?: string;
  createdAt: string;
}

export interface SearchFilters {
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  minSize?: number;
  maxSize?: number;
  facilities?: string[];
  rooms?: number;
}
