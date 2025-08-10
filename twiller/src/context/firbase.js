
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAkSNZWMsUbY6Nf-DzchZTQ6Oebqy6m_Bo",
  authDomain: "twitter-f91cd.firebaseapp.com",
  projectId: "twitter-f91cd",
  storageBucket: "twitter-f91cd.firebasestorage.app",
  messagingSenderId: "590001615815",
  appId: "1:590001615815:web:33fb088050db6715059fe2",
  measurementId: "G-Z3DLL5SSF3"
};
const app = initializeApp(firebaseConfig);
export const auth=getAuth(app)
export default app
// const analytics = getAnalytics(app);
