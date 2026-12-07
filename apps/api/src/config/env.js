"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
// Auto-detect test runner
if (process.env.npm_lifecycle_event === "test" || process.argv.some((a) => a.includes("test"))) {
    process.env.NODE_ENV = "test";
}
// Load .env from cwd or from apps/api
dotenv_1.default.config({ path: path_1.default.resolve(process.cwd(), ".env") });
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, "../../.env") });
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, "../../../.env") });
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(["development", "test", "production"]).default(process.env.VERCEL === "1" ? "production" : "development"),
    PORT: zod_1.z.coerce.number().default(4000),
    DATABASE_URL: zod_1.z.string().default("postgresql://yegnabet_user:87654321@localhost:5432/yegnabet?schema=public"),
    REDIS_URL: zod_1.z.string().default("redis://localhost:6379"),
    JWT_ACCESS_SECRET: zod_1.z.string().min(16).default("yegnabet_super_secret_jwt_access_key_2026_dev_only"),
    JWT_REFRESH_SECRET: zod_1.z.string().min(16).default("yegnabet_super_secret_jwt_refresh_key_2026_dev_only"),
    JWT_ACCESS_EXPIRES_IN: zod_1.z.string().default("15m"),
    JWT_REFRESH_EXPIRES_DAYS: zod_1.z.coerce.number().default(30),
    S3_ENDPOINT: zod_1.z.string().default("http://localhost:9000"),
    S3_UPLOAD_ENDPOINT: zod_1.z.string().optional(),
    S3_PUBLIC_ENDPOINT: zod_1.z.string().default("http://localhost:9000"),
    S3_PUBLIC_BUCKET_URL: zod_1.z.string().url().optional(),
    S3_REGION: zod_1.z.string().default("us-east-1"),
    S3_BUCKET: zod_1.z.string().default("room-images"),
    S3_UPLOAD_BUCKET: zod_1.z.string().min(1).default("room-uploads"),
    S3_ACCESS_KEY: zod_1.z.string().default("minioadmin"),
    S3_SECRET_KEY: zod_1.z.string().default("minioadminpassword"),
    S3_FORCE_PATH_STYLE: zod_1.z.string().transform((v) => v === "true").default("true"),
    TELEGRAM_BOT_TOKEN: zod_1.z.string().optional().default(""),
    TELEGRAM_CHANNEL_ID: zod_1.z.string().default("@hibret_tech"),
    SITE_URL: zod_1.z.string().default("http://localhost:8080"),
    CORS_ORIGIN: zod_1.z.string().default("http://localhost:8080,http://localhost:3000,http://localhost:5173"),
    LOG_LEVEL: zod_1.z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
});
const parsedEnv = envSchema.safeParse(process.env);
if (!parsedEnv.success) {
    console.error("❌ Invalid environment variables at boot:", parsedEnv.error.format());
    process.exit(1);
}
exports.env = parsedEnv.data;
