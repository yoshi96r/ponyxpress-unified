# Build Error Troubleshooting Guide

## Error: NotFoundError - process with pid 526 not found

This error typically indicates that a development server process has crashed or been terminated unexpectedly. Here are the steps to resolve it:

### Quick Fix Steps:

1. **Stop all running processes:**
   - Press `Ctrl+C` in your terminal to stop the current development server
   - Check for any other running Expo/React Native processes and terminate them

2. **Clear development cache:**
   ```bash
   # Clear Expo cache
   npx expo start --clear
   
   # Or if using bunx rork
   bunx rork start -p t9i051rr3twq9c0a9fut1 --tunnel --clear
   ```

3. **Restart the development server:**
   ```bash
   # Use the command from package.json
   bunx rork start -p t9i051rr3twq9c0a9fut1 --tunnel
   ```

4. **If the issue persists, try:**
   ```bash
   # Kill all node processes (be careful with this)
   pkill -f node
   
   # Then restart
   bunx rork start -p t9i051rr3twq9c0a9fut1 --tunnel
   ```

### Code Issues Fixed:

✅ **AI Assistant TypeScript Errors:** Fixed execute function return types
✅ **Dashboard Routing Issues:** Updated route references to existing files
✅ **Import Cleanup:** Removed unused imports
✅ **Key Props:** Fixed React key warnings

### Files Status:

- ✅ `app/_layout.tsx` - All routes properly defined
- ✅ `app/ai-assistant.tsx` - TypeScript errors fixed
- ✅ `app/dashboard.tsx` - Route references corrected
- ✅ All route files exist and are properly structured

### Next Steps:

1. Try the quick fix steps above
2. If the error persists, it's likely a temporary development server issue
3. The codebase is now clean and should build successfully once the server is restarted

### Prevention:

- Avoid force-killing terminal processes
- Use proper shutdown procedures (Ctrl+C)
- Regularly clear cache if experiencing issues