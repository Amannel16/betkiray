import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "./useAuth";
import { toast } from "./use-toast";
import { RoomListItem } from "@yegnabet/shared";

export const useFavorites = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Favorite room IDs query
  const { data: favoriteIds = [] } = useQuery({
    queryKey: ["favorite-ids", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const res = await api.get<string[]>("/favorites/ids");
      return res.success && res.data ? res.data : [];
    },
    enabled: !!user,
  });

  // Favorite full room list query
  const {
    data: favoriteRooms = [],
    isLoading: isRoomsLoading,
    refetch: refetchFavoriteRooms,
  } = useQuery({
    queryKey: ["favorite-rooms", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const res = await api.get<RoomListItem[]>("/favorites");
      return res.success && res.data ? res.data : [];
    },
    enabled: !!user,
  });

  // Toggle favorite with optimistic updates
  const toggleMutation = useMutation({
    mutationFn: async ({ roomId, isCurrentlyFavorite }: { roomId: string; isCurrentlyFavorite: boolean }) => {
      if (isCurrentlyFavorite) {
        return api.delete(`/favorites/${roomId}`);
      } else {
        return api.post(`/favorites/${roomId}`, {});
      }
    },
    onMutate: async ({ roomId, isCurrentlyFavorite }) => {
      // Cancel queries so they don't overwrite optimistic update
      await queryClient.cancelQueries({ queryKey: ["favorite-ids", user?.id] });
      await queryClient.cancelQueries({ queryKey: ["favorite-rooms", user?.id] });

      const prevIds = queryClient.getQueryData<string[]>(["favorite-ids", user?.id]) || [];
      const prevRooms = queryClient.getQueryData<RoomListItem[]>(["favorite-rooms", user?.id]) || [];

      // Optimistically update IDs
      const nextIds = isCurrentlyFavorite
        ? prevIds.filter((id) => id !== roomId)
        : [...prevIds, roomId];
      queryClient.setQueryData(["favorite-ids", user?.id], nextIds);

      // Optimistically update rooms
      if (isCurrentlyFavorite) {
        queryClient.setQueryData(
          ["favorite-rooms", user?.id],
          prevRooms.filter((r) => r.id !== roomId)
        );
      }

      return { prevIds, prevRooms };
    },
    onError: (err, variables, context) => {
      if (context) {
        queryClient.setQueryData(["favorite-ids", user?.id], context.prevIds);
        queryClient.setQueryData(["favorite-rooms", user?.id], context.prevRooms);
      }
      toast({
        title: "Action failed",
        description: "Could not update favorites.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["favorite-ids", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["favorite-rooms", user?.id] });
    },
  });

  const toggleFavorite = (roomId: string) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save your favorite rooms.",
      });
      return;
    }
    const isCurrentlyFavorite = favoriteIds.includes(roomId);
    toggleMutation.mutate({ roomId, isCurrentlyFavorite });
  };

  const isFavorite = (roomId: string) => favoriteIds.includes(roomId);

  return {
    favoriteIds,
    favoriteRooms,
    isRoomsLoading,
    refetchFavoriteRooms,
    toggleFavorite,
    isFavorite,
    isPending: toggleMutation.isPending,
  };
};

