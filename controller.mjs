import 'dotenv/config';
import express from 'express';
import asyncHandler from 'express-async-handler';
import * as model from './model.mjs';
import cors from 'cors';

const app = express();
app.use(express.json())
app.use(cors()); // may be needed when connecting main service

const PORT = process.env.PORT || 3001;

// Routes
app.get("/recordtags/:id", asyncHandler(model.handleGetTags))

// Create a new tag
app.post("/tags", asyncHandler(model.handleCreateTag));

// Attach an existing tag to a record
app.post("/recordtags", asyncHandler(model.handleAttachTag));

// Remove a specific tag from a sticky note
app.delete(
  "/recordtags/:id/:tagName",
  asyncHandler(model.handleRemoveTag)
);

// Remove all tags associated with a deleted note
app.delete(
  "/recordtags/:id",
  asyncHandler(model.handleRemoveAllNoteTags)
);

app.listen(PORT, async () => {
  console.log(`Server listening on port ${PORT}...`);
});

