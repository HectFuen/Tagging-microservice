import * as queries from './database_prep.mjs'

async function handleGetTags(request, response) {
  const tags = queries.getTags.all(request.params.id);
  response.json(tags.map(tag => tag.name));
}

// Handle requests to create a new tag
async function handleCreateTag(request, response) {
  const { tag_name } = request.body;

  // Check that a tag name was provided
  if (typeof tag_name !== "string" || !tag_name.trim()) {
    return response.status(400).json({
      error: "A valid tag name is required"
    });
  }

  const name = tag_name.trim();

  // Check whether this tag already exists
  const existingTag = queries.db.prepare(
    "SELECT id FROM tags WHERE name = ?"
  ).get(name);

  if (existingTag) {
    return response.status(409).json({
      error: "Tag already exists"
    });
  }

  // Insert the new tag into the database
  const result = queries.createTag.run(name);

  // Return the new tag's ID and name
  return response.status(201).json({
    id: result.lastInsertRowid,
    name: name
  });
}

// Attach an existing tag to a record
async function handleAttachTag(request, response) {
  const { tag_name, record_id } = request.body;

  // Validate the request
  if (
    typeof tag_name !== "string" ||
    !tag_name.trim() ||
    (typeof record_id !== "string" && typeof record_id !== "number") ||
    !String(record_id).trim()
  ) {
    return response.status(400).json({
      error: "A valid tag_name and record_id are required"
    });
  }

  const name = tag_name.trim();
  const recordId = String(record_id).trim();

  // Find the tag by its name
  const tag = queries.db.prepare(
    "SELECT id FROM tags WHERE name = ?"
  ).get(name);

  if (!tag) {
    return response.status(404).json({
      error: "Tag not found. Create the tag first."
    });
  }

  // Prevent attaching the same tag twice
  const existing = queries.db.prepare(`
    SELECT id FROM record_tags
    WHERE tag_id = ? AND record_id = ?
  `).get(tag.id, recordId);

  if (existing) {
    return response.status(409).json({
      error: "Tag is already attached to this record"
    });
  }

  // Attach the tag to the record
  queries.attachTag.run(tag.id, recordId);

  return response.status(201).json({
    tag_name: name, 
    record_id: recordId,
    message: "Tag attached successfully"
  });
}

// Remove a specific tag from a sticky note
async function handleRemoveTag(request, response) {
  const { id, tagName } = request.params;

  const result = queries.removeTag.run(id, tagName);

  if (result.changes === 0) {
    return response.status(404).json({
      error: "Tag not found on this note"
    });
  }

  return response.json({
    message: "Tag removed successfully"
  });
}

// Remove all tag associations when a sticky note is deleted
async function handleRemoveAllNoteTags(request, response) {
  const { id } = request.params;

  const result = queries.removeAllNoteTags.run(id);

  return response.json({
    message: "All note tags removed successfully",
    removedCount: result.changes
  });
}

export { 
  handleGetTags, 
  handleCreateTag, 
  handleAttachTag,
  handleRemoveTag,
  handleRemoveAllNoteTags 
};
