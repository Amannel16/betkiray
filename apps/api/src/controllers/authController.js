"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.changePassword = exports.resetPassword = exports.forgotPassword = exports.me = exports.logoutAll = exports.logout = exports.refresh = exports.login = exports.register = void 0;
const authService_js_1 = require("../services/authService.js");
const env_js_1 = require("../config/env.js");
const REFRESH_COOKIE_NAME = "yegnabet_refresh_token";
const setRefreshCookie = (res, token) => {
    const isProd = env_js_1.env.NODE_ENV === "production" || process.env.VERCEL === "1";
    res.cookie(REFRESH_COOKIE_NAME, token, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        maxAge: env_js_1.env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
        path: "/api/v1/auth",
    });
};
const clearRefreshCookie = (res) => {
    const isProd = env_js_1.env.NODE_ENV === "production" || process.env.VERCEL === "1";
    res.clearCookie(REFRESH_COOKIE_NAME, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        path: "/api/v1/auth",
    });
};
const register = async (req, res, next) => {
    try {
        const result = await authService_js_1.authService.register(req.body);
        setRefreshCookie(res, result.refreshToken);
        res.status(201).json({
            success: true,
            data: result,
            message: "Account created successfully. Awaiting administrator approval.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.register = register;
const login = async (req, res, next) => {
    try {
        const result = await authService_js_1.authService.login(req.body);
        setRefreshCookie(res, result.refreshToken);
        res.status(200).json({
            success: true,
            data: result,
            message: "Signed in successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
const refresh = async (req, res, next) => {
    try {
        // Check cookie first (web), then body (mobile)
        const token = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
        const result = await authService_js_1.authService.refreshToken(token);
        setRefreshCookie(res, result.refreshToken);
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        clearRefreshCookie(res);
        next(error);
    }
};
exports.refresh = refresh;
const logout = async (req, res, next) => {
    try {
        const token = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
        await authService_js_1.authService.logout(token);
        clearRefreshCookie(res);
        res.status(200).json({
            success: true,
            message: "Signed out successfully.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.logout = logout;
const logoutAll = async (req, res, next) => {
    try {
        if (req.user) {
            await authService_js_1.authService.logoutAll(req.user.id);
        }
        clearRefreshCookie(res);
        res.status(200).json({
            success: true,
            message: "Signed out of all active sessions.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.logoutAll = logoutAll;
const me = async (req, res) => {
    res.status(200).json({
        success: true,
        data: req.user,
    });
};
exports.me = me;
const forgotPassword = async (req, res, next) => {
    try {
        const resetToken = await authService_js_1.authService.forgotPassword(req.body.email);
        res.status(200).json({
            success: true,
            message: "If your email is registered, you will receive password reset instructions.",
            // Include token in dev/test environment for easy testing
            ...(env_js_1.env.NODE_ENV !== "production" ? { debugToken: resetToken } : {}),
        });
    }
    catch (error) {
        next(error);
    }
};
exports.forgotPassword = forgotPassword;
const resetPassword = async (req, res, next) => {
    try {
        await authService_js_1.authService.resetPassword(req.body);
        clearRefreshCookie(res);
        res.status(200).json({
            success: true,
            message: "Password has been successfully reset. Please sign in with your new password.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.resetPassword = resetPassword;
const changePassword = async (req, res, next) => {
    try {
        await authService_js_1.authService.changePassword(req.user.id, req.body);
        clearRefreshCookie(res);
        res.status(200).json({
            success: true,
            message: "Password changed successfully. Please log in again.",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.changePassword = changePassword;
