export type RoomsStackParamList = {
  RoomsList: undefined;
  RoomDetail: { id: string; title: string };
  Chat: { conversationId: string; propertyTitle?: string; otherUserName?: string };
  Notifications: undefined;
};

export type OwnerStackParamList = {
  OwnerList: undefined;
  RoomForm: { id?: string };
};

export type AdminTabsParamList = {
  AdminStats: undefined;
  AdminUsers: undefined;
  AdminRooms: undefined;
  AdminReports: undefined;
};

export type RoommatesStackParamList = {
  RoommatesList: undefined;
  RoommateDetail: { id: string; title: string };
  CreateRoommate: undefined;
  MyRoommateDashboard: undefined;
};

export type MainTabParamList = {
  Rooms: undefined;
  Roommates: undefined;
  Favorites: undefined;
  ViewingRequests: undefined;
  Messages: undefined;
  Owner?: undefined;
  Admin?: undefined;
  Profile: undefined;
};
