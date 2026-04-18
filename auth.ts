import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { findUserByEmail, addUser } from "./app/api/_lib/mockUsers";
import { hashPassword } from "./app/api/_lib/storage";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password required");
        }

        console.log(`Attempting to authorize user: ${credentials.email}`);
        const user = await findUserByEmail(credentials.email);
        if (!user) {
          console.log(`User not found for email: ${credentials.email}`);
          throw new Error("Invalid credentials");
        }

        const providedPasswordHash = hashPassword(credentials.password);
        // डेटाबेस में 'password' या 'passwordHash' कोई भी फील्ड हो सकता है।
        // storage.ts के अनुसार 'passwordHash' होना चाहिए।
        const storedPasswordHash = user.password || user.passwordHash;

        console.log(`Provided password hash: ${providedPasswordHash}`);
        console.log(`Stored password hash: ${storedPasswordHash}`);

        if (storedPasswordHash === providedPasswordHash) {
          console.log(`Authorization successful for user: ${user.email}`);
          return {
            id: user.id,
            email: user.email,
            name: user.name,
          };
        }
        console.log(`Password mismatch for user: ${credentials.email}`);
        throw new Error("Invalid credentials");
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      // For Google OAuth users
      if (account?.provider === "google") {
        const existingUser = await findUserByEmail(user.email!);
        
        if (!existingUser) {
          // Auto-register Google users
          const newUser = {
            name: user.name || "",
            email: user.email || "",
            password: "", // OAuth users don't have password
            dob: "",
            phone: "",
            provider: "google",
            createdAt: new Date(),
          };
          await addUser(newUser);
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET || "your-secret-key-change-this",
};

export const { handlers, auth } = NextAuth(authOptions);
