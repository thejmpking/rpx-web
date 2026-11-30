# Royal Apex website admin

The editor is available at **/admin** on the same domain as the website. It requires the existing Node server.

## Set up local access

1. Add a unique password of at least 16 characters as ADMIN_PASSWORD in the project's .env file. Keep the SMTP settings already in that file.
2. Run the following commands from the project directory.

   ~~~powershell
   npm run build
   npm start
   ~~~

3. Open [the local admin panel](http://localhost:3000/admin) and sign in. If the browser drops the session cookie on local HTTP, set ADMIN_SECURE_COOKIE=false in .env and restart the server.
4. Select a section, edit the fields, and choose **Publish changes**. Open **View website** to see the published content.

## Content controls

- Edit page and shared copy, quote form labels, statistics, capabilities, brand names, contact details, and search metadata.
- Add, remove, and reorder product and category entries. Before publishing a category removal, reassign or remove the products that use it. Product specifications can be added and removed within each product.
- Replace the logo, browser icon, hero artwork, and catalog images using HTTPS URLs or paths to files hosted on the website.

## Hosting

Run one Node process behind HTTPS. Set ADMIN_PASSWORD in the hosting environment and keep the default secure session cookie. If using a reverse proxy, route both **/admin** and **/api/** to the Node server. The same server serves the built website.

Published content is stored in **data/site-content.json** by default. Keep that file on a writable persistent disk and include it in backups. Set CONTENT_FILE to override its location. The checked-in content supplies the starting values for a new installation. Sign-in sessions expire after eight hours or when the Node process restarts.

The contact email fields control what visitors see and where the fallback email links point. The enquiry form's automatic delivery uses the server's MAIL_TO and SMTP settings.
