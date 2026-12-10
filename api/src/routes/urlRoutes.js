const express = require("express");
const router = express.Router();
const { createShortUrl } = require("../controllers/urlController");   
const { redirectToUrl } = require("../controllers/redirectController");
const { listUrls } = require("../controllers/adminController");
const { validateUrl } = require("../middleware/validateUrl");
router.post("/shorten", validateUrl, createShortUrl); 
router.get("/admin/urls", listUrls); 
router.get("/:code", redirectToUrl); 
module.exports = router; 


