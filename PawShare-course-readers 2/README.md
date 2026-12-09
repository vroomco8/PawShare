# PawShare course readers

Open this folder in VS Code, stop any old PawShare server on port 3001 with Control+C, then run npm ci and npm start. Open http://127.0.0.1:3001/ and click Marketplace.

- public/index.html is the landing page from the HW 3 two-page pattern.
- public/marketplace.html is the interactive page. Its JavaScript uses HW 3 event listeners and DOM methods.
- public/styles/index.css styles both pages. The image in public/assets uses the HW 1 relative path pattern.
- public/scripts/marketplace.js uses the HW 5 fetch, await, and JSON pattern.
- server.js handles GET and POST and saves readers in listings.json.

## Demo and Postman

Try searching LEGALST 184, switching to trade, and publishing a reader with a small JPEG, PNG, or WebP photo. Refresh to check that it stays listed. The two seed listings are labeled samples and have no seller contact. A posted email appears on that listing.

In Postman, send GET to http://127.0.0.1:3001/api/listings. In Params, add course=LEGALST 184 to see a filtered result. Publishing through the browser sends a POST to the same endpoint with the photo and listing fields.
