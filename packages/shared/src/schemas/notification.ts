import { z } from "zod";

export const updateNotificationPreferencesSchema = z.object({
  listing_approved_in_app: z.boolean().optional(),
  listing_approved_email: z.boolean().optional(),
  referral_success_in_app: z.boolean().optional(),
  referral_success_email: z.boolean().optional(),
  reward_earned_in_app: z.boolean().optional(),
  reward_earned_email: z.boolean().optional(),
  new_message_in_app: z.boolean().optional(),
  new_message_email: z.boolean().optional(),
  price_drop_in_app: z.boolean().optional(),
  price_drop_email: z.boolean().optional(),
  saved_search_match_in_app: z.boolean().optional(),
  saved_search_match_email: z.boolean().optional(),
  boost_expiring_in_app: z.boolean().optional(),
  boost_expiring_email: z.boolean().optional(),
});

