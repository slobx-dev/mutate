// Firebase web config for cloud save and rankings (Firebase console > Project settings > Your apps > Web app).
// These values are not secret: the security rules in firestore.rules protect the data.
// While apiKey is empty the game runs without cloud features (no buttons are shown).
const E=(import.meta as any).env||{};
/* VITE_EMU=1 (npm run dev) talks to the local Firebase emulators instead, for testing */
export const EMU=!!E.VITE_EMU;
export const FB=EMU?{apiKey:'demo-key',authDomain:'demo-mutate.firebaseapp.com',projectId:'demo-mutate',appId:'demo'}:{
 apiKey:'',
 authDomain:'',
 projectId:'',
 appId:'',
};
