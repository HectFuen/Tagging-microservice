const API_URL = "http://localhost:3001";

// Test requesting tags from the microservice
async function testGetTags() {
    const recordId = "mistborn";

    console.log("REQUEST: Getting tags for record:", recordId);

    const response = await fetch(
        `${API_URL}/recordtags/${encodeURIComponent(recordId)}`
    );

    const data = await response.json();

    console.log("RESPONSE STATUS:", response.status);
    console.log("RECEIVED DATA:", data);
}

// Test creating a new tag
async function testCreateTag() {
    const tagName = "Assignment7Demo-" + Date.now();

    console.log("\nREQUEST: Creating tag:", tagName);

    const response = await fetch(`${API_URL}/tags`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            tag_name: tagName
        })
    });

    const data = await response.json();

    console.log("RESPONSE STATUS:", response.status);
    console.log("RECEIVED DATA:", data);
    return tagName;
}

// Test attaching an existing tag to a record
async function testAttachTag(tagName) {
    const recordId = "assignment7-test-record-" + Date.now();

    console.log("\nREQUEST: Attaching tag to record:", recordId);

    const response = await fetch(`${API_URL}/recordtags`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            record_id: recordId,
            tag_name: tagName
        })
    });

    const data = await response.json();

    console.log("RESPONSE STATUS:", response.status);
    console.log("RECEIVED DATA:", data);
    return recordId;
}

// Run the test
async function runTests() {
    await testGetTags();
    
    const newTag = await testCreateTag();

    const newRecordId = await testAttachTag(newTag);

    console.log("\nVERIFY: Retrieving tags from the new record");

    const response = await fetch(
        `${API_URL}/recordtags/${encodeURIComponent(newRecordId)}`
    );

    const data = await response.json();

    console.log("RESPONSE STATUS:", response.status);
    console.log("RECEIVED DATA:", data);

    if (!response.ok || !Array.isArray(data) || !data.includes(newTag)) {
        throw new Error("Tag verification failed");
    }

    console.log("SUCCESS: Created tag was attached and retrieved!");
}

runTests().catch(console.error);