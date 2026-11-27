"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyReferrals = exports.getMyRewards = exports.applyBoostCredit = void 0;
const boostService_js_1 = require("../services/boostService.js");
const applyBoostCredit = async (req, res, next) => {
    try {
        const { roomId, creditId, days } = req.body;
        const result = await boostService_js_1.boostService.applyRewardCredit(req.user.id, roomId, creditId, days);
        res.status(200).json({
            success: true,
            data: result,
            message: "Listing boost successfully applied.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.applyBoostCredit = applyBoostCredit;
const getMyRewards = async (req, res, next) => {
    try {
        const rewards = await boostService_js_1.boostService.getUserRewards(req.user.id);
        res.status(200).json({
            success: true,
            data: rewards,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyRewards = getMyRewards;
const getMyReferrals = async (req, res, next) => {
    try {
        const referrals = await boostService_js_1.boostService.getUserReferrals(req.user.id);
        res.status(200).json({
            success: true,
            data: referrals,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyReferrals = getMyReferrals;
