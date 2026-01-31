const { google } = require('googleapis');
const { getFirestore } = require('firebase-admin/firestore');
const logger = require("firebase-functions/logger");

// Initialize OAuth2 client (requires env vars in production)
const oauth2Client = new google.auth.OAuth2(
    process.env.CLIENT_ID,
    process.env.CLIENT_SECRET,
    process.env.REDIRECT_URL
);

async function uploadToYouTube(clipId) {
    const clipRef = getFirestore().collection('clips').doc(clipId);
    const clipSnap = await clipRef.get();

    if (!clipSnap.exists) {
        throw new Error("Clip not found");
    }

    const clipData = clipSnap.data();

    // In a real app, we need to retrieve the user's stored refresh token
    // const userTokens = await getUserTokens(clipData.userId);
    // oauth2Client.setCredentials(userTokens);

    // Mock upload
    logger.info("Mock uploading to YouTube", { title: clipData.title });

    /* Real implementation skeleton:
    const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

    const res = await youtube.videos.insert({
        part: 'snippet,status',
        requestBody: {
            snippet: {
                title: clipData.title,
                description: clipData.description,
                tags: ['Shorts'],
                categoryId: '22'
            },
            status: {
                privacyStatus: 'private', // or public
                publishAt: clipData.publishTime // if future
            }
        },
        media: {
            body: fs.createReadStream(clipData.localFilePath) // Need to download first
        }
    });
    */

    // Update status
    await clipRef.update({
        status: 'uploaded',
        youtubeId: 'mock-youtube-id',
        uploadedAt: new Date()
    });
}

module.exports = { uploadToYouTube };
