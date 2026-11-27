"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.duplicateDetectionService = exports.DuplicateDetectionService = void 0;
exports.getTrigrams = getTrigrams;
exports.computeTrigramSimilarity = computeTrigramSimilarity;
exports.computeWordJaccard = computeWordJaccard;
const prisma_js_1 = require("../db/prisma.js");
/**
 * Generates character 3-grams for text similarity
 */
function getTrigrams(text) {
    const normalized = text.toLowerCase().replace(/[^a-z0-9]/g, " ").trim().replace(/\s+/g, " ");
    const trigrams = new Set();
    for (let i = 0; i <= normalized.length - 3; i++) {
        trigrams.add(normalized.slice(i, i + 3));
    }
    return trigrams;
}
/**
 * Computes Dice-Sorensen coefficient between two string trigram sets (0.0 to 1.0)
 */
function computeTrigramSimilarity(a, b) {
    if (!a || !b)
        return 0;
    if (a.toLowerCase().trim() === b.toLowerCase().trim())
        return 1.0;
    const triA = getTrigrams(a);
    const triB = getTrigrams(b);
    if (triA.size === 0 || triB.size === 0)
        return 0;
    let intersection = 0;
    for (const tri of triA) {
        if (triB.has(tri)) {
            intersection++;
        }
    }
    return (2 * intersection) / (triA.size + triB.size);
}
/**
 * Computes word Jaccard similarity (0.0 to 1.0)
 */
function computeWordJaccard(a, b) {
    const wordsA = new Set(a.toLowerCase().replace(/[^a-z0-9]/g, " ").split(/\s+/).filter((w) => w.length > 2));
    const wordsB = new Set(b.toLowerCase().replace(/[^a-z0-9]/g, " ").split(/\s+/).filter((w) => w.length > 2));
    if (wordsA.size === 0 || wordsB.size === 0)
        return 0;
    let intersection = 0;
    for (const w of wordsA) {
        if (wordsB.has(w))
            intersection++;
    }
    const union = new Set([...wordsA, ...wordsB]).size;
    return union === 0 ? 0 : intersection / union;
}
class DuplicateDetectionService {
    async detectDuplicate(input) {
        const { title, city, area, price, roomsCount, bathrooms, excludeRoomId } = input;
        // Fetch active listings in the same city for comparison
        const candidates = await prisma_js_1.prisma.room.findMany({
            where: {
                city: { equals: city, mode: "insensitive" },
                deletedAt: null,
                ...(excludeRoomId ? { id: { not: excludeRoomId } } : {}),
            },
            select: {
                id: true,
                title: true,
                description: true,
                area: true,
                price: true,
                roomsCount: true,
                bathrooms: true,
            },
            take: 100,
        });
        let highestScore = 0;
        let matchedCandidate = null;
        for (const candidate of candidates) {
            // 1. Title Similarity (Trigram + Word Jaccard hybrid)
            const trigramSim = computeTrigramSimilarity(title, candidate.title);
            const wordSim = computeWordJaccard(title, candidate.title);
            const titleScore = trigramSim * 0.6 + wordSim * 0.4;
            // 2. Location Area Match
            const areaMatch = area.toLowerCase().trim() === candidate.area.toLowerCase().trim()
                ? 1.0
                : computeTrigramSimilarity(area, candidate.area) > 0.5
                    ? 0.7
                    : 0.0;
            // 3. Price Proximity
            const candPrice = Number(candidate.price);
            const priceDiffRatio = Math.abs(price - candPrice) / Math.max(price, candPrice, 1);
            const priceScore = priceDiffRatio === 0 ? 1.0 : priceDiffRatio <= 0.05 ? 0.9 : priceDiffRatio <= 0.15 ? 0.5 : 0.0;
            // 4. Room Configuration
            const roomsScore = roomsCount === candidate.roomsCount ? 1.0 : 0.0;
            const bathScore = bathrooms === candidate.bathrooms ? 1.0 : 0.0;
            // Weighted Composite Score
            const compositeScore = titleScore * 0.35 +
                areaMatch * 0.20 +
                priceScore * 0.25 +
                roomsScore * 0.10 +
                bathScore * 0.10;
            if (compositeScore > highestScore) {
                highestScore = compositeScore;
                matchedCandidate = candidate;
            }
        }
        const DUPLICATE_THRESHOLD = 0.75;
        if (highestScore >= DUPLICATE_THRESHOLD && matchedCandidate) {
            return {
                isDuplicate: true,
                duplicateOfId: matchedCandidate.id,
                score: Math.round(highestScore * 100) / 100,
                reason: `High similarity (${Math.round(highestScore * 100)}%) with existing listing "${matchedCandidate.title}" in ${matchedCandidate.area}.`,
                matchedTitle: matchedCandidate.title,
            };
        }
        return {
            isDuplicate: false,
            score: Math.round(highestScore * 100) / 100,
        };
    }
}
exports.DuplicateDetectionService = DuplicateDetectionService;
exports.duplicateDetectionService = new DuplicateDetectionService();
