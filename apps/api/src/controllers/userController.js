"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerPushToken = exports.getUserRewards = exports.getUserReferrals = exports.updateProfile = exports.getProfile = void 0;
const userService_js_1 = require("../services/userService.js");
const getProfile = async (req, res, next) => {
    try {
        const profile = await userService_js_1.userService.getProfile(req.user.id);
        res.status(200).json({
            success: true,
            data: profile,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getProfile = getProfile;
const updateProfile = async (req, res, next) => {
    try {
        const updated = await userService_js_1.userService.updateProfile(req.user.id, req.body);
        res.status(200).json({
            success: true,
            data: updated,
            message: "Profile updated successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateProfile = updateProfile;
const getUserReferrals = async (req, res, next) => {
    try {
        const referrals = await userService_js_1.userService.getUserReferrals(req.user.id);
        res.status(200).json({
            success: true,
            data: referrals,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getUserReferrals = getUserReferrals;
const getUserRewards = async (req, res, next) => {
    try {
        const rewards = await userService_js_1.userService.getUserRewards(req.user.id);
        res.status(200).json({
            success: true,
            data: rewards,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getUserRewards = getUserRewards;
const registerPushToken = async (req, res, next) => {
    try {
        const { pushToken } = req.body;
        await userService_js_1.userService.updatePushToken(req.user.id, pushToken);
        res.status(200).json({
            success: true,
            message: "Push notification token registered successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.registerPushToken = registerPushToken;
