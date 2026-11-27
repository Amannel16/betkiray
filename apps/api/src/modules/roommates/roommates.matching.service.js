"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roommateMatchingService = exports.RoommateMatchingService = void 0;
class RoommateMatchingService {
    /**
     * Calculate compatibility between a user's search criteria/preferences
     * and a specific roommate listing.
     */
    calculateCompatibility(userCriteria, listing) {
        const breakdown = [];
        const reasons = [];
        const listingPrice = Number(listing.monthlyContribution);
        // 1. Budget Compatibility (Weight: 25%)
        let budgetScore = 0;
        if (userCriteria.targetBudget && userCriteria.targetBudget > 0) {
            const budgetDiff = Math.abs(listingPrice - userCriteria.targetBudget);
            const diffRatio = budgetDiff / userCriteria.targetBudget;
            if (listingPrice <= userCriteria.targetBudget) {
                budgetScore = 25;
                reasons.push("Rent contribution is within your target budget");
            }
            else if (diffRatio <= 0.15) {
                budgetScore = 18;
                reasons.push("Rent contribution is very close to your budget (within 15%)");
            }
            else if (diffRatio <= 0.3) {
                budgetScore = 10;
            }
            else {
                budgetScore = 0;
            }
            breakdown.push({
                category: "budget",
                title: "Budget compatibility",
                matched: budgetScore >= 18,
                score: budgetScore,
            });
        }
        else {
            budgetScore = 20; // neutral default if user did not specify budget
        }
        // 2. Location Compatibility (Weight: 25%)
        let locationScore = 0;
        const sameCity = !userCriteria.city ||
            userCriteria.city.toLowerCase() === listing.city.toLowerCase();
        const sameArea = !userCriteria.area ||
            userCriteria.area.toLowerCase() === listing.area.toLowerCase();
        if (sameCity && sameArea) {
            locationScore = 25;
            if (userCriteria.area) {
                reasons.push(`Located in your preferred area (${listing.area}, ${listing.city})`);
            }
        }
        else if (sameCity) {
            locationScore = 15;
            reasons.push(`Located in ${listing.city}`);
        }
        else {
            locationScore = 0;
        }
        breakdown.push({
            category: "location",
            title: "Location match",
            matched: locationScore >= 15,
            score: locationScore,
        });
        // 3. Move-in Date Compatibility (Weight: 15%)
        let moveInScore = 12; // default reasonable
        if (userCriteria.moveInDate && listing.moveInDate) {
            const userDate = new Date(userCriteria.moveInDate).getTime();
            const listingDate = new Date(listing.moveInDate).getTime();
            const diffDays = Math.abs(userDate - listingDate) / (1000 * 60 * 60 * 24);
            if (diffDays <= 14) {
                moveInScore = 15;
                reasons.push("Move-in timeline matches within 2 weeks");
            }
            else if (diffDays <= 30) {
                moveInScore = 10;
                reasons.push("Move-in timeline is compatible (within 1 month)");
            }
            else {
                moveInScore = 5;
            }
        }
        breakdown.push({
            category: "moveIn",
            title: "Move-in schedule",
            matched: moveInScore >= 10,
            score: moveInScore,
        });
        // 4. Accommodation & Occupancy (Weight: 15%)
        let occupancyScore = 10;
        if (listing.availableSpaces > 0) {
            occupancyScore = 15;
            if (userCriteria.accommodationType &&
                userCriteria.accommodationType === listing.accommodationType) {
                reasons.push(`Preferred accommodation type (${listing.accommodationType.replace(/_/g, " ")})`);
            }
        }
        else {
            occupancyScore = 0;
        }
        breakdown.push({
            category: "occupancy",
            title: "Available space",
            matched: occupancyScore > 0,
            score: occupancyScore,
        });
        // 5. Lifestyle Preferences (Weight: 20%)
        let lifestyleScore = 0;
        const prefs = listing.preferences;
        let checkedCount = 0;
        if (prefs) {
            if (userCriteria.smoking && prefs.smoking) {
                checkedCount++;
                if (userCriteria.smoking === prefs.smoking) {
                    lifestyleScore += 4;
                    reasons.push("Smoking preference aligned");
                }
            }
            if (userCriteria.pets && prefs.pets) {
                checkedCount++;
                if (userCriteria.pets === prefs.pets) {
                    lifestyleScore += 4;
                    reasons.push("Pet preference aligned");
                }
            }
            if (userCriteria.cleanliness && prefs.cleanliness) {
                checkedCount++;
                if (userCriteria.cleanliness === prefs.cleanliness) {
                    lifestyleScore += 4;
                    reasons.push("Cleanliness standards aligned");
                }
            }
            if (userCriteria.sleepSchedule && prefs.sleepSchedule) {
                checkedCount++;
                if (userCriteria.sleepSchedule === prefs.sleepSchedule) {
                    lifestyleScore += 4;
                    reasons.push("Sleep schedule compatible");
                }
            }
            if (userCriteria.livingEnvironment && prefs.livingEnvironment) {
                checkedCount++;
                if (userCriteria.livingEnvironment === prefs.livingEnvironment) {
                    lifestyleScore += 4;
                    reasons.push("Living environment preference aligned");
                }
            }
        }
        if (checkedCount === 0) {
            lifestyleScore = 15; // neutral when no specific filters are checked
        }
        else {
            // Normalize to 20
            lifestyleScore = Math.min(20, Math.round((lifestyleScore / (checkedCount * 4)) * 20));
        }
        breakdown.push({
            category: "lifestyle",
            title: "Lifestyle compatibility",
            matched: lifestyleScore >= 12,
            score: lifestyleScore,
        });
        const totalScore = Math.min(100, Math.max(0, budgetScore + locationScore + moveInScore + occupancyScore + lifestyleScore));
        let level = "LOW";
        if (totalScore >= 80)
            level = "HIGH";
        else if (totalScore >= 65)
            level = "MEDIUM";
        else if (totalScore >= 45)
            level = "MODERATE";
        if (reasons.length === 0) {
            reasons.push("General profile criteria compatible");
        }
        return {
            score: totalScore,
            level,
            reasons,
            breakdown,
        };
    }
}
exports.RoommateMatchingService = RoommateMatchingService;
exports.roommateMatchingService = new RoommateMatchingService();
