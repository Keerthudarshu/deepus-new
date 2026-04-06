# Image Upload & Display Debugging Guide

## Issue Summary
Attachment images are not displaying in the admin Return Management panel.

## Root Cause Analysis

### Potential Issues (in order of likelihood):

1. **URLs not being stored in database correctly**
   - The upload endpoint might be returning relative URLs instead of absolute URLs
   - OR the frontend might be storing URLs in the wrong format

2. **Images stored but URLs not accessible from frontend**
   - Spring Boot not serving files from `./uploads` directory
   - WebConfig not properly configured
   - CORS issues preventing image loading

3. **Frontend not parsing attachmentsJson correctly**
   - JSON parsing error
   - Data structure mismatch

## Verification Steps

### Step 1: Check Backend Compilation
```bash
cd "e:\eduprajna website\Deepus\backend"
./mvnw -DskipTests clean compile
# Should show BUILD SUCCESS
```

### Step 2: Test Upload Endpoint Directly
1. Open the test file: `e:\eduprajna website\Deepus\test-upload.html` in a browser
2. Verify "Backend is running" message
3. Select test image files and upload
4. Check the returned URLs - they should look like: `http://localhost:8080/uploads/1765973153242_301.webp`

### Step 3: Verify Files Are Stored
```powershell
Get-ChildItem -Path "e:\eduprajna website\Deepus\backend\uploads" -Force | Select-Object Name, Length, LastWriteTime
# Should show recently uploaded files
```

### Step 4: Test Direct Image Access
1. From the test file upload response, copy one of the image URLs
2. Paste directly in browser address bar: `http://localhost:8080/uploads/1765973153242_301.webp`
3. Image should display or show download prompt
4. If 404 error: Spring Boot is not serving the files correctly

### Step 5: Check Database
```sql
SELECT id, attachmentsJson FROM return_requests ORDER BY requested_at DESC LIMIT 5;
```

Expected format in attachmentsJson column:
```json
[
  {"url": "http://localhost:8080/uploads/1765973153242_301.webp", "name": "301.webp", "type": "image"},
  {"url": "http://localhost:8080/uploads/1765973153246_301a.jpg", "name": "301a.jpg", "type": "image"}
]
```

If showing: `[{"name": "301.webp", "size": 205058}]` (no URL), then files weren't uploaded.

### Step 6: Check Frontend Console
1. Open Admin Panel Returns & Refunds section
2. Open Browser DevTools (F12)
3. Check Console tab for logged information:
   - "Fetched returns:" should show all return data
   - "Rendering attachments for return X:" should show parsed attachments
   - "Attachment X: URL=..." should show the full URL being used

### Step 7: Check Network Requests
1. In DevTools, go to Network tab
2. Look for image requests (URLs starting with `http://localhost:8080/uploads/`)
3. Check the response:
   - Status 200: Image exists and is being served ✓
   - Status 404: Image not found ✗
   - Status 0: CORS issue or backend not running ✗

## Quick Fix Checklist

- [x] Backend compiles without errors
- [ ] Upload endpoint returns full URLs (http://localhost:8080/uploads/...)
- [ ] Files exist in `./backend/uploads/` directory
- [ ] Spring WebConfig is configured to serve `/uploads/**` path
- [ ] Database stores full URLs in attachmentsJson
- [ ] Frontend can load images directly by URL in browser
- [ ] Admin panel component receives and parses attachments correctly

## File Locations

**Backend:**
- Upload Controller: `backend/src/main/java/com/eduprajna/Controller/AttachmentUploadController.java`
- Web Config: `backend/src/main/java/com/eduprajna/config/WebConfig.java`
- Properties: `backend/src/main/resources/application-dev.properties`
- Upload Directory: `backend/uploads/` (should be automatically created)

**Frontend:**
- Return Form: `frontend/src/pages/return-request/index.jsx`
- Admin Panel: `frontend/src/pages/admin-panel/components/ReturnManagement.jsx`
- API Service: `frontend/src/services/returnsApi.js`
- Test Page: `test-upload.html`

## Common Errors & Solutions

### Error 1: "Invalid attachment data"
**Cause:** attachmentsJson not parseable as JSON  
**Solution:** Check database column format, ensure it's valid JSON

### Error 2: "No attachments"
**Cause:** attachmentsJson is empty array or null  
**Solution:** Verify files were uploaded before creating return request

### Error 3: Image shows broken image icon in admin panel
**Cause:** URL is correct but image not loading from backend  
**Solution:** 
- Check if backend is running
- Verify WebConfig `/uploads/**` handler is configured
- Check file permissions on `./uploads` directory

### Error 4: 404 when accessing image directly
**Cause:** Spring Boot not configured to serve static files from `./uploads`  
**Solution:** Ensure WebConfig.java has the resource handler configured

## Testing with curl (Windows PowerShell)

```powershell
# Test backend health
curl http://localhost:8080/api/products -Method GET

# Test image access
curl http://localhost:8080/uploads/1765973153242_301.webp -OutFile test-image.webp
# If successful, file will be downloaded with correct size
```

## Performance Notes

- Image files are stored with timestamp prefixes: `{timestamp}_{originalname}`
- WebConfig sets 1-day cache for uploads (`setCachePeriod(86400)`)
- Frontend should not attempt to compress/resize (browser can handle it)
- Large files (>10MB) may need FormData.append with progress tracking

## Next Steps If Issue Persists

1. Restart backend: `./mvnw spring-boot:run` in dev mode
2. Clear browser cache: Ctrl+Shift+Delete
3. Check backend logs for errors: `server.log` or console output
4. Verify database connection is working
5. Test upload endpoint in isolation using test-upload.html
