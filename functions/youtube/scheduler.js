const { onSchedule } = require("firebase-functions/v2/scheduler");
const { getFirestore } = require('firebase-admin/firestore');
const { uploadToYouTube } = require("./uploader");
const logger = require("firebase-functions/logger");

exports.checkScheduledUploads = onSchedule("every 5 minutes", async (event) => {
    const now = new Date();
    const clipsRef = getFirestore().collection('clips');

    // Check for clips that are 'scheduled' and publishTime is in the past
    // Note: In real app, date comparison strings need ISO format consistency
    const snapshot = await clipsRef
        .where('status', '==', 'scheduled')
        .where('publishTime', '<=', now.toISOString())
        .get();

    if (snapshot.empty) {
        logger.info("No scheduled uploads due.");
        return;
    }

    const promises = snapshot.docs.map(async (doc) => {
        try {
            await uploadToYouTube(doc.id);
        } catch (error) {
            logger.error(`Failed to upload clip ${doc.id}`, error);
            await doc.ref.update({ status: 'failed', error: error.message });
        }
    });

    await Promise.all(promises);
});
