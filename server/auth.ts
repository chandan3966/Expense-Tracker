import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as FacebookStrategy } from "passport-facebook";
import bcrypt from "bcryptjs";
import { storage } from "./storage";
import type { User } from "@shared/schema";

declare global {
  namespace Express {
    interface User extends Omit<import("@shared/schema").User, "passwordHash"> {}
  }
}

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: number, done) => {
  try {
    const user = await storage.getUserById(id);
    if (!user) return done(null, false);
    const { passwordHash, ...safeUser } = user;
    done(null, safeUser);
  } catch (err) {
    done(err);
  }
});

// Local (email + password) strategy
passport.use(
  new LocalStrategy(
    { usernameField: "email" },
    async (email, password, done) => {
      try {
        const user = await storage.getUserByEmail(email);
        if (!user) return done(null, false, { message: "Invalid email or password" });
        if (!user.passwordHash) return done(null, false, { message: "This account uses social login" });
        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return done(null, false, { message: "Invalid email or password" });
        const { passwordHash, ...safeUser } = user;
        return done(null, safeUser);
      } catch (err) {
        return done(err);
      }
    }
  )
);

// Google OAuth strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  const googleCallbackURL = process.env.GOOGLE_CALLBACK_URL || "/api/auth/google/callback";
  console.log("[auth] Google OAuth callback URL:", googleCallbackURL);
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: googleCallbackURL,
        proxy: true,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await storage.getUserByGoogleId(profile.id);
          if (!user) {
            const email = profile.emails?.[0]?.value;
            if (email) {
              user = await storage.getUserByEmail(email);
            }
            if (user) {
              user = await storage.updateUser(user.id, { googleId: profile.id });
            } else {
              user = await storage.createUser({
                name: profile.displayName || "User",
                email: profile.emails?.[0]?.value ?? null,
                googleId: profile.id,
                profilePicture: profile.photos?.[0]?.value ?? null,
                emailVerified: true,
                phone: null,
                passwordHash: null,
                facebookId: null,
              });
            }
          }
          if (!user) return done(new Error("Failed to create user"));
          const { passwordHash, ...safeUser } = user;
          return done(null, safeUser);
        } catch (err) {
          return done(err as Error);
        }
      }
    )
  );
}

// Facebook OAuth strategy
if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  passport.use(
    new FacebookStrategy(
      {
        clientID: process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL: "/api/auth/facebook/callback",
        profileFields: ["id", "displayName", "photos", "email"],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await storage.getUserByFacebookId(profile.id);
          if (!user) {
            const email = profile.emails?.[0]?.value;
            if (email) {
              user = await storage.getUserByEmail(email);
            }
            if (user) {
              user = await storage.updateUser(user.id, { facebookId: profile.id });
            } else {
              user = await storage.createUser({
                name: profile.displayName || "User",
                email: profile.emails?.[0]?.value ?? null,
                facebookId: profile.id,
                profilePicture: profile.photos?.[0]?.value ?? null,
                emailVerified: true,
                phone: null,
                passwordHash: null,
                googleId: null,
              });
            }
          }
          if (!user) return done(new Error("Failed to create user"));
          const { passwordHash, ...safeUser } = user;
          return done(null, safeUser);
        } catch (err) {
          return done(err as Error);
        }
      }
    )
  );
}

export default passport;
