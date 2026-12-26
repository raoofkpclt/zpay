// // import {
// //   signInWithEmailAndPassword, sendPasswordResetEmail, signInWithPhoneNumber,
// //   RecaptchaVerifier, getAdditionalUserInfo, updateProfile, deleteUser, signOut,
// //   type ConfirmationResult,
// // } from "firebase/auth";
// // import { doc, getDoc, setDoc, serverTimestamp, type DocumentData } from "firebase/firestore";
// // import { auth, db } from "../config/firebase";

// // export type Role = "admin" | "user";
// // export type Profile = { uid: string; role: Role; name: string; phone: string; plan: string };

// // export const HOME_BY_ROLE: Record<Role, string> = { admin: "/admin", user: "/" };

// // /** A user document without role "admin" is a normal user. */
// // export const toProfile = (uid: string, d: DocumentData): Profile => ({
// //   uid,
// //   role: d.role === "admin" ? "admin" : "user",
// //   name: d.name ?? "",
// //   phone: d.phone ?? "",
// //   plan: d.plan ?? "free",
// // });

// // export class AuthServiceError extends Error {}

// // const MESSAGES: Record<string, string> = {
// //   "auth/invalid-credential": "Wrong email or password.",
// //   "auth/invalid-email": "Enter a valid email.",
// //   "auth/invalid-phone-number": "Enter a valid 10-digit mobile number.",
// //   "auth/invalid-verification-code": "That OTP is incorrect.",
// //   "auth/code-expired": "That OTP expired. Send a new one.",
// //   "auth/too-many-requests": "Too many attempts. Try again later.",
// // };

// // export function errorText(e: unknown) {
// //   if (e instanceof AuthServiceError) return e.message;
// //   const code = (e as { code?: string }).code;
// //   return (code && MESSAGES[code]) || `Something went wrong (${code ?? "unknown"}).`;
// // }

// // const fail = (e: unknown) => new AuthServiceError(errorText(e));

// // /* ---------- Admin: email and password ---------- */
// // export const AuthService = {
// //   async login(email: string, password: string): Promise<Profile> {
// //     try {
// //       const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
// //       const snap = await getDoc(doc(db, "users", user.uid));
// //       if (snap.data()?.role !== "admin") {
// //         await signOut(auth);
// //         throw new AuthServiceError("This account is not an admin.");
// //       }
// //       return toProfile(user.uid, snap.data()!);
// //     } catch (e) {
// //       throw fail(e);
// //     }
// //   },
// //   async resetPassword(email: string) {
// //     try {
// //       await sendPasswordResetEmail(auth, email.trim());
// //     } catch (e) {
// //       throw fail(e);
// //     }
// //   },
// // };

// // /* ---------- User: mobile and OTP ---------- */
// // export const logout = () => signOut(auth);

// // let verifier: RecaptchaVerifier | null = null;
// // export async function sendOtp(phone: string) {
// //   verifier?.clear();
// //   const box = document.getElementById("recaptcha")!;
// //   box.innerHTML = "<div></div>";
// //   verifier = new RecaptchaVerifier(auth, box.firstElementChild as HTMLElement, { size: "invisible" });
// //   return signInWithPhoneNumber(auth, `+91${phone}`, verifier);
// // }

// // /** Pass an invitation code to register; omit it to log in. */
// // export async function verifyOtp(confirmation: ConfirmationResult, otp: string, inviteCode?: string) {
// //   const result = await confirmation.confirm(otp);
// //   const { user } = result;
// //   const ref = doc(db, "users", user.uid);
// //   if ((await getDoc(ref)).exists()) return;

// //   if (inviteCode === undefined) {
// //     if (getAdditionalUserInfo(result)?.isNewUser) await deleteUser(user);
// //     else await signOut(auth);
// //     throw new AuthServiceError("No account for this number. Please sign up first.");
// //   }
// //   await updateProfile(user, { displayName: user.phoneNumber });
// //   await setDoc(ref, {
// //     name: "", phone: user.phoneNumber, inviteCode,
// //     plan: "free", createdAt: serverTimestamp(),
// //   });
// // }


// import {
//   signInWithEmailAndPassword, sendPasswordResetEmail, signInWithPhoneNumber,
//   RecaptchaVerifier, updateProfile, signOut,
//   type ConfirmationResult,
// } from "firebase/auth";
// import { doc, getDoc, setDoc, serverTimestamp, type DocumentData } from "firebase/firestore";
// import { auth, db } from "../config/firebase";

// export type Role = "admin" | "user";
// export type Profile = { uid: string; role: Role; name: string; phone: string; plan: string };

// export const HOME_BY_ROLE: Record<Role, string> = { admin: "/admin", user: "/" };

// /** A user document without role "admin" is a normal user. */
// export const toProfile = (uid: string, d: DocumentData): Profile => ({
//   uid,
//   role: d.role === "admin" ? "admin" : "user",
//   name: d.name ?? "",
//   phone: d.phone ?? "",
//   plan: d.plan ?? "free",
// });

// export class AuthServiceError extends Error {}

// const MESSAGES: Record<string, string> = {
//   "auth/invalid-credential": "Wrong email or password.",
//   "auth/invalid-email": "Enter a valid email.",
//   "auth/invalid-phone-number": "Enter a valid 10-digit mobile number.",
//   "auth/invalid-verification-code": "That OTP is incorrect.",
//   "auth/code-expired": "That OTP expired. Send a new one.",
//   "auth/too-many-requests": "Too many attempts. Try again later.",
//   "auth/operation-not-allowed": "Phone sign-in or SMS to this region is not enabled.",
//   "auth/billing-not-enabled": "SMS needs billing enabled. Use a test number for now.",
//   "auth/captcha-check-failed": "Verification failed. Check the authorized domain.",
//   "permission-denied": "Permission denied. Check the Firestore rules.",
// };

// export function errorText(e: unknown) {
//   if (e instanceof AuthServiceError) return e.message;
//   const code = (e as { code?: string }).code;
//   return (code && MESSAGES[code]) || `Something went wrong (${code ?? "unknown"}).`;
// }

// const fail = (e: unknown) => new AuthServiceError(errorText(e));

// /* ---------- Admin: email and password ---------- */
// export const AuthService = {
//   async login(email: string, password: string): Promise<Profile> {
//     try {
//       const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
//       const snap = await getDoc(doc(db, "users", user.uid));
//       if (snap.data()?.role !== "admin") {
//         await signOut(auth);
//         throw new AuthServiceError("This account is not an admin.");
//       }
//       return toProfile(user.uid, snap.data()!);
//     } catch (e) {
//       throw fail(e);
//     }
//   },
//   async resetPassword(email: string) {
//     try {
//       await sendPasswordResetEmail(auth, email.trim());
//     } catch (e) {
//       throw fail(e);
//     }
//   },
// };

// /* ---------- User: mobile and OTP ---------- */
// export const logout = () => signOut(auth);

// let verifier: RecaptchaVerifier | null = null;

// export async function sendOtp(phone: string) {
//   verifier?.clear();
//   const box = document.getElementById("recaptcha")!;
//   box.innerHTML = "<div></div>";
//   verifier = new RecaptchaVerifier(auth, box.firstElementChild as HTMLElement, { size: "invisible" });
//   return signInWithPhoneNumber(auth, `+91${phone}`, verifier);
// }

// /** Logs in an existing user, or registers the number first if it is new. */
// export async function verifyOtp(confirmation: ConfirmationResult, otp: string, inviteCode = "") {
//   const { user } = await confirmation.confirm(otp);
//   const ref = doc(db, "users", user.uid);
//   if ((await getDoc(ref)).exists()) return;

//   await updateProfile(user, { displayName: user.phoneNumber });
//   await setDoc(ref, {
//     name: "",
//     phone: user.phoneNumber,
//     inviteCode,
//     plan: "free",
//     createdAt: serverTimestamp(),
//   });
// }

import {
  signInWithEmailAndPassword, sendPasswordResetEmail, signInWithPhoneNumber,
  RecaptchaVerifier, updateProfile, signOut, deleteUser, getAdditionalUserInfo,
  type ConfirmationResult,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp, type DocumentData } from "firebase/firestore";
import { auth, db } from "../config/firebase";

export type Role = "admin" | "user";
export type Profile = { uid: string; role: Role; name: string; phone: string; plan: string };

export const HOME_BY_ROLE: Record<Role, string> = { admin: "/admin", user: "/" };

/** A user document without role "admin" is a normal user. */
export const toProfile = (uid: string, d: DocumentData): Profile => ({
  uid,
  role: d.role === "admin" ? "admin" : "user",
  name: d.name ?? "",
  phone: d.phone ?? "",
  plan: d.plan ?? "free",
});

export class AuthServiceError extends Error {}

const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/invalid-email": "Enter a valid email.",
  "auth/invalid-phone-number": "Enter a valid 10-digit mobile number.",
  "auth/invalid-verification-code": "That OTP is incorrect.",
  "auth/code-expired": "That OTP expired. Send a new one.",
  "auth/too-many-requests": "Too many attempts. Try again later.",
  "auth/operation-not-allowed": "Phone sign-in or SMS to this region is not enabled.",
  "auth/billing-not-enabled": "SMS needs billing enabled. Use a test number for now.",
  "auth/captcha-check-failed": "Verification failed. Check the authorized domain.",
  "permission-denied": "Permission denied. Check the Firestore rules.",
};

export function errorText(e: unknown) {
  if (e instanceof AuthServiceError) return e.message;
  const code = (e as { code?: string }).code;
  return (code && MESSAGES[code]) || `Something went wrong (${code ?? "unknown"}).`;
}

const fail = (e: unknown) => new AuthServiceError(errorText(e));

/* ---------- Admin: email and password ---------- */
export const AuthService = {
  async login(email: string, password: string): Promise<Profile> {
    try {
      const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.data()?.role !== "admin") {
        await signOut(auth);
        throw new AuthServiceError("This account is not an admin.");
      }
      return toProfile(user.uid, snap.data()!);
    } catch (e) {
      throw fail(e);
    }
  },
  async resetPassword(email: string) {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (e) {
      throw fail(e);
    }
  },
};

/* ---------- User: mobile and OTP ---------- */
export const logout = () => signOut(auth);

let verifier: RecaptchaVerifier | null = null;

export async function sendOtp(phone: string) {
  verifier?.clear();
  const box = document.getElementById("recaptcha")!;
  box.innerHTML = "<div></div>";
  verifier = new RecaptchaVerifier(auth, box.firstElementChild as HTMLElement, { size: "invisible" });
  return signInWithPhoneNumber(auth, `+91${phone}`, verifier);
}

/* Invitation codes */
export async function getAppSettings() {
  const d = (await getDoc(doc(db, "settings", "app"))).data();
  return { defaultCode: (d?.defaultCode ?? "") as string, apkUrl: (d?.apkUrl ?? "") as string };
}
export const saveAppSettings = (s: { defaultCode: string; apkUrl: string }) => setDoc(doc(db, "settings", "app"), s);

/** Makes the user's own code usable by people they invite. */
export async function publishCode() {
  const uid = auth.currentUser?.uid;
  if (uid) await setDoc(doc(db, "inviteCodes", uid.slice(0, 8).toUpperCase()), { uid }).catch(() => {});
}

async function isValidCode(code: string) {
  if (!/^[A-Z0-9]{4,32}$/.test(code)) return false;
  if (code === (await getAppSettings()).defaultCode) return true;
  return (await getDoc(doc(db, "inviteCodes", code))).exists();
}

/** Pass an invitation code to register; omit it to log in. */
export async function verifyOtp(confirmation: ConfirmationResult, otp: string, inviteCode?: string) {
  const result = await confirmation.confirm(otp);
  const { user } = result;
  const ref = doc(db, "users", user.uid);
  if ((await getDoc(ref)).exists()) return;

  if (inviteCode === undefined || !(await isValidCode(inviteCode))) {
    const message = inviteCode === undefined ? "No account for this number. Register on our website with an invitation code." : "Invalid invitation code.";
    sessionStorage.setItem("authError", message);
    if (getAdditionalUserInfo(result)?.isNewUser) await deleteUser(user);
    else await signOut(auth);
    throw new AuthServiceError(message);
  }
  await updateProfile(user, { displayName: user.phoneNumber });
  sessionStorage.setItem("showDownload", "1");
  await setDoc(ref, { name: "", phone: user.phoneNumber, inviteCode, plan: "free", createdAt: serverTimestamp() });
  await publishCode();
}
