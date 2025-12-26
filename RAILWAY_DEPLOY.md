# Railway Deployment Guide for Church Planner

This guide will help you deploy the backend and MySQL database on Railway.

## Prerequisites

1. A Railway account (sign up at https://railway.app)
2. Your GitHub repository connected to Railway
3. The database schema file (`church_planner_v2 (2).sql`)

## Step 1: Create a New Railway Project

1. Go to https://railway.app and sign in
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your `Church_Planner` repository

## Step 2: Add MySQL Database

1. In your Railway project, click "+ New"
2. Select "Database" → "Add MySQL"
3. Railway will automatically create a MySQL database and provide connection details
4. Note the database name (you'll need it later)

## Step 3: Deploy the Backend Service

1. In your Railway project, click "+ New"
2. Select "GitHub Repo" → Choose your repository
3. Railway will detect the Dockerfile in `backend/` directory
4. Set the **Root Directory** to `backend` in the service settings:
   - Go to your service → Settings → Root Directory
   - Set it to `backend`

## Step 4: Configure Environment Variables

In your backend service settings, go to "Variables" and add:

### Required Variables:

```
SECRET_KEY=your-secret-key-here-generate-a-strong-one
MYSQL_HOST=${{MySQL.MYSQLHOST}}
MYSQL_USER=${{MySQL.MYSQLUSER}}
MYSQL_PASSWORD=${{MySQL.MYSQLPASSWORD}}
MYSQL_DB=${{MySQL.MYSQLDATABASE}}
MYSQL_PORT=${{MySQL.MYSQLPORT}}
DATABASE_URL=${{MySQL.DATABASE_URL}}
```

**Note:** Railway provides MySQL connection variables automatically. Use the `${{MySQL.VARIABLE_NAME}}` syntax to reference them.

### Optional Variables:

```
CORS_ORIGINS=https://your-vercel-frontend.vercel.app,https://your-domain.com
PORT=5000
```

**Important:** 
- Replace `your-vercel-frontend.vercel.app` with your actual Vercel frontend URL
- Generate a strong `SECRET_KEY` (you can use: `python -c "import secrets; print(secrets.token_urlsafe(32))"`)

## Step 5: Set Up Database Schema

After the database is created:

1. Go to your MySQL service in Railway
2. Click on the "Data" tab
3. Click "Query" or use Railway's MySQL CLI
4. Copy and paste the contents of `church_planner_v2 (2).sql`
5. Execute the SQL script to create all tables

**Alternative:** Use Railway's MySQL CLI:
```bash
railway connect mysql
# Then paste and run your SQL schema
```

## Step 6: Deploy and Verify

1. Railway will automatically deploy when you push to your GitHub repository
2. Check the "Deployments" tab to see build logs
3. Once deployed, Railway will provide a public URL (e.g., `https://your-app.up.railway.app`)
4. Test the API endpoint: `https://your-app.up.railway.app/health` (if you have a health endpoint)

## Step 7: Update Frontend Configuration

Update your frontend to point to the Railway backend URL:

1. In your Vercel frontend, add an environment variable:
   ```
   REACT_APP_API_URL=https://your-app.up.railway.app
   ```
   Or update your `auth.js` to use the Railway URL instead of localhost.

2. Update CORS_ORIGINS in Railway to include your Vercel frontend URL:
   ```
   CORS_ORIGINS=https://your-frontend.vercel.app
   ```

## Troubleshooting

### Database Connection Issues

- Verify all MySQL environment variables are set correctly
- Check that `DATABASE_URL` is properly formatted
- Ensure the database schema has been executed

### CORS Errors

- Make sure `CORS_ORIGINS` includes your frontend URL
- Check that Railway's public domain is automatically added (it should be)

### Port Issues

- Railway automatically sets the `PORT` environment variable
- The Dockerfile and Procfile are configured to use `$PORT`
- Default port is 5000 if PORT is not set

### Build Failures

- Check that `requirements.txt` is in the root directory
- Verify the Dockerfile path is correct (`backend/Dockerfile`)
- Check build logs in Railway dashboard

## Railway Free Tier Notes

- Railway's free tier includes $5/month credit
- Services may sleep after inactivity (paid plans keep services always-on)
- Database storage is limited on free tier
- Consider upgrading for production use

## Next Steps

1. Set up a custom domain (optional, paid feature)
2. Configure automatic deployments from main branch
3. Set up monitoring and alerts
4. Configure backups for your MySQL database

## Support

- Railway Docs: https://docs.railway.app
- Railway Discord: https://discord.gg/railway

