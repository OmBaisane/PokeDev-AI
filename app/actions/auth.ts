"use server";

import { cookies } from "next/headers";

import { connectToDatabase } from "@/lib/db/mongoose";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { generateSecureToken, hashToken } from "@/lib/auth/tokens";
import { authRateLimits } from "@/lib/auth/rate-limit";
import {
  createSessionCookie,
  deleteSessionCookie,
  SESSION_COOKIE_NAME,
} from "@/lib/auth/session";
import { registerSchema, loginSchema } from "@/lib/validations/auth";

import { User } from "@/models/User";
import { Session } from "@/models/Session";

type AuthResult = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

// REGISTER

export async function registerUser(input: unknown): Promise<AuthResult> {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your details.",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const { name, email, password } = parsed.data;
  let stage = "rate-limit";

  try {
    const rateLimit = await authRateLimits.register.limit(email);

    if (!rateLimit.success) {
      return {
        success: false,
        message: "Too many registration attempts. Please try again later.",
      };
    }

    stage = "database-connection";
    await connectToDatabase();

    stage = "existing-user-check";
    const existingUser = await User.exists({ email });

    if (existingUser) {
      return {
        success: false,
        message: "Unable to create account with these details.",
      };
    }

    stage = "password-hashing";
    const passwordHash = await hashPassword(password);

    stage = "user-creation";
    await User.create({ name, email, passwordHash });

    return {
      success: true,
      message: "Account created successfully. You can now log in.",
    };
  } catch (error) {
    const errorCode =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : undefined;

    console.error("[registerUser] Registration failed:", {
      stage,
      errorName: error instanceof Error ? error.name : "UnknownError",
      errorCode,
    });

    return {
      success: false,
      message: "Unable to complete registration. Please try again.",
    };
  }
}

// LOGIN

export async function loginUser(input: unknown): Promise<AuthResult> {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid email or password.",
    };
  }

  const { email, password } = parsed.data;

  try {
    const rateLimit = await authRateLimits.login.limit(email);

    if (!rateLimit.success) {
      return {
        success: false,
        message: "Too many login attempts. Please try again later.",
      };
    }

    await connectToDatabase();

    const user = await User.findOne({
      email,
      isActive: true,
    }).select("+passwordHash");

    if (!user || !(await verifyPassword(user.passwordHash, password))) {
      return {
        success: false,
        message: "Invalid email or password.",
      };
    }

    const rawToken = generateSecureToken();

    await Session.create({
      userId: user._id,
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    await createSessionCookie(rawToken);

    return {
      success: true,
      message: "Login successful.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to log in. Please try again.",
    };
  }
}

// LOGOUT

export async function logoutUser(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (token) {
      await connectToDatabase();

      await Session.deleteOne({
        tokenHash: hashToken(token),
      });
    }
  } finally {
    await deleteSessionCookie();
  }
}
