// Platform settings. The app name appears on screens; change it in one place here.
const CONFIG = {
  appName: 'CivilQuest',
  // Where instructors manage classes (the portal page of this site).
  portalUrl: 'https://convironment.com/civilquest/portal.html',
  // The student app's address (used for class join links and QR codes).
  appUrl: 'https://convironment.com/civilquest/',
  // Accounts that can create invite codes for colleagues (your User UID).
  adminUids: ['Nt7TekxbV5e6gRcInxQmBZhWcD53'],
  // Stripe checkout link for instructor subscriptions. Leave empty until paid plans open.
  subscribeUrl: '',
  // Every instructor can create classes and build courses free until the end of this day (launch offer).
  // Keep it in step with the date in firestore.rules (instructorActive).
  freeUntil: '2027-06-30',
  // Student feedback is saved for the admin in the portal (Student feedback). A copy is also sent to this
  // Google Apps Script web app, which emails it to info@convironment.com and adds it to a sheet.
  feedbackHook: 'https://script.google.com/macros/s/AKfycbzC0X0O07hN2Yl5qWPoXtWGLWKl1AR0AzDtm6p_dgey1Ze191h-6TyguYQMU7qvZj-bqg/exec',
  // Your Firebase project (same project as Condenser Lab; separate collections).
  firebase: {
    apiKey: 'AIzaSyBebhBHI7sBnk2w_EKW2UOzz1cCEmxGYd8',
    authDomain: 'gamification-in-enve.firebaseapp.com',
    projectId: 'gamification-in-enve',
    storageBucket: 'gamification-in-enve.firebasestorage.app',
    messagingSenderId: '1092410563784',
    appId: '1:1092410563784:web:8337e3b7656e98e19d99fd'
  }
};
