
import { redisClient } from "@/utils/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { createHash } from "crypto";


const signUpIpLimit = new Ratelimit({
    redis: redisClient,
    limiter: Ratelimit.slidingWindow(10, '1 h'),
    prefix: "voiceaura:signup:ip"
});

const signupEmailLimiter = new Ratelimit({
    redis: redisClient,
    limiter: Ratelimit.slidingWindow(3, "24 h"),
    prefix: "voiceaura:signup:email",
});

function hashKey(value: string) {
    return createHash("sha256").update(value).digest("hex");
}

export async function SignupRateLimit(
    ip: string,
    email: string
) {
    const ReadyEmail = email.trim().toLowerCase();
    const [ipResult, emailResult] = await Promise.all([
        signUpIpLimit.limit(hashKey(ip)),
        signupEmailLimiter.limit(hashKey(ReadyEmail))
    ]);
    const failed = [ipResult, emailResult].filter((r) => !r.success);

    return {
        success: failed.length === 0,
        reset: failed.length ? Math.max(...failed.map((r) => r.reset)) : 0,
    };
}