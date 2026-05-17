// firebaseConfig.js
export const firebaseConfig = { 
  apiKey: "AIzaSyDErjt9kYyMdyiuFQAi3IhFl0tP4pbT_5A", 
  databaseURL: "https://wolfmessenger-v1-default-rtdb.firebaseio.com", 
  projectId: "wolfmessenger-v1" 
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
export const db = firebase.database();