# BetAll Admin API Routes

These are the admin-specific Express routes for BetAll.

## Usage

### Option A: Mount in the main backend
Copy `routes/admin.js` into the main betall-backend and mount it:

```js
const adminRoutes = require('./routes/admin');
app.use('/api/admin', adminRoutes);
```

### Option B: Run as a separate service
Set up a standalone Express server that mounts these routes with the same Supabase config.
