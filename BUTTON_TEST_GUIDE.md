# 🧪 AliMeet Button Testing Guide

## Quick Start

Your AliMeet app is now running on **http://localhost:3030**

### To Test Buttons:

### Method 1: Open Browser DevTools (Recommended)
1. Open **http://localhost:3030** in your browser
2. Press **F12** or **Ctrl+Shift+I** (Windows) / **Cmd+Option+I** (Mac) to open Developer Tools
3. Click on the **Console** tab
4. Watch the console messages when you click buttons:
   - **Login button** → Should show: `🔑 Showing login form`
   - **Sign Up button** → Should show: `📝 Showing register form`
   - **Start Instant Meeting** → Should show: `🎥 Starting instant meeting`
   - **Join Meeting** → Should show: `🚪 Showing join form`

### If buttons still don't work:
- ❌ Check Console for red error messages
- ❌ Look for missing function errors like "showLoginForm is not defined"
- ❌ Check if modals appear (they might be there but invisible)

---

## Debug Test Page

We've created a comprehensive debug page to help identify any issues:

**Go to: http://localhost:3030/test.html**

This page will:
✅ Check if all button functions exist  
✅ Test if modals are in the DOM  
✅ Verify form elements  
✅ Show detailed debugging information  
✅ Allow you to test each button individually  

---

## Common Issues & Solutions

### Issue 1: Click buttons but nothing happens
**Possible Causes:**
- Browser console has JavaScript errors
- Modal CSS display issues
- Functions not loading properly

**Solution:**
1. Open DevTools (F12)
2. Go to Console tab
3. Look for red errors
4. Click a button and check console output
5. Share the error message for help

### Issue 2: Modal appears but can't see it
**Solution:**
- Try clicking outside the modal to close it, then reopen
- Check if modal is behind other elements
- Try resizing browser window

### Issue 3: Forms don't submit
**Solution:**
- Try entering test data:
  - **Login**: email@test.com / password123
  - **Join**: meeting_code / your_name
- Check if form validation is blocking submission

---

## What Each Button Should Do

| Button | Action | Result |
|--------|--------|--------|
| **Login** (Nav) | Opens login modal | See login form popup |
| **Sign Up** (Nav) | Opens signup modal | See registration form popup |
| **Start Instant Meeting** (Card) | Redirects to new room | Browser navigates to `/room/{code}` |
| **Schedule Meeting** (Card) | Shows alert | See "Coming soon" message |
| **Join Meeting** (Card) | Opens join modal | See join meeting form popup |

---

## Testing Checklist

- [ ] Server running on port 3030 ✅
- [ ] Can see landing page with AliMeet branding
- [ ] Can see 3 cards (Start, Schedule, Join)
- [ ] Can see Login/Sign Up buttons in navigation
- [ ] DevTools console shows "✅ AliMeet app loaded successfully"
- [ ] Clicking "Login" shows console message "🔑 Showing login form"
- [ ] Clicking "Sign Up" shows console message "📝 Showing register form"
- [ ] Clicking "Start Instant Meeting" shows console message "🎥 Starting instant meeting"
- [ ] Clicking "Join Meeting" shows console message "🚪 Showing join form"
- [ ] Modal dialog boxes appear when buttons clicked

---

## If Everything is Working:

✅ All buttons are functional  
✅ All modals display correctly  
✅ Forms can be submitted  
✅ Navigation works  

The app is ready to use! 🎉

---

## Report Issues

If buttons still aren't working after these tests:
1. **Open the debug test page**: http://localhost:3030/test.html
2. **Take a screenshot** of the test results
3. **Open DevTools Console** and share any error messages
4. **Let us know**: Which buttons work and which don't
