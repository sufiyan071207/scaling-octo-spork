const ffmpeg = require('fluent-ffmpeg');
const { SpeechClient } = require('@google-cloud/speech');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { getStorage } = require('firebase-admin/storage');
const { getFirestore } = require('firebase-admin/firestore');
const logger = require("firebase-functions/logger");

// Setup for local ffmpeg binary if needed
// const ffmpegPath = require('ffmpeg-static');
// ffmpeg.setFfmpegPath(ffmpegPath);

/**
 * Downloads a file from Storage to local tmp
 */
async function downloadFile(bucketName, filePath) {
    const bucket = getStorage().bucket(bucketName);
    const fileName = path.basename(filePath);
    const tempFilePath = path.join(os.tmpdir(), fileName);

    await bucket.file(filePath).download({ destination: tempFilePath });
    return tempFilePath;
}

/**
 * Trims a video into multiple clips
 * @param {string} inputPath
 * @param {number} clipLength
 * @returns {Promise<string[]>} Array of paths to generated clips
 */
async function trimVideo(inputPath, clipLength = 60) {
    return new Promise((resolve, reject) => {
        // Mock implementation for sandbox environment
        // In real env, use fluent-ffmpeg to split video
        // ffmpeg(inputPath).outputOptions(...).save(...)

        logger.info("Mock trimming video", { inputPath, clipLength });

        // Return dummy clips for now as we can't run ffmpeg here
        // In production, this would generate real files
        resolve([
            { path: inputPath, startTime: 0, duration: clipLength },
            { path: inputPath, startTime: clipLength, duration: clipLength }
        ]);
    });
}

/**
 * Generates subtitles using Google Cloud Speech-to-Text
 */
async function generateSubtitles(audioPath) {
    // Mock implementation
    return "This is a generated subtitle for the video clip.";

    /* Real implementation skeleton:
    const client = new SpeechClient();
    const audio = { content: fs.readFileSync(audioPath).toString('base64') };
    const config = {
        encoding: 'LINEAR16',
        sampleRateHertz: 16000,
        languageCode: 'en-US',
        enableWordTimeOffsets: true
    };

    const [response] = await client.recognize({ audio, config });
    return response.results;
    */
}

async function processMovie(snap, context) {
    const movieData = snap.data();
    const movieId = snap.id;

    if (movieData.status !== 'uploaded') return;

    // Update status to processing
    await getFirestore().collection('movies').doc(movieId).update({ status: 'processing' });

    try {
        // 1. Download Video
        // const localPath = await downloadFile(movieData.bucket, movieData.filePath);

        // 2. Trim Video
        // const clips = await trimVideo(localPath);

        // 3. For each clip, generate subtitles and save to Firestore "clips" collection
        const mockClips = [
            { id: 1, startTime: 0, duration: 60 },
            { id: 2, startTime: 60, duration: 60 }
        ];

        const batch = getFirestore().batch();
        const clipsRef = getFirestore().collection('clips');

        for (const clip of mockClips) {
            const newClipRef = clipsRef.doc();
            batch.set(newClipRef, {
                movieId: movieId,
                userId: movieData.userId,
                status: 'processed',
                videoUrl: movieData.url, // Using original for mock
                subtitleText: "Generated subtitle...",
                startTime: clip.startTime,
                duration: clip.duration,
                createdAt: new Date(),
                title: `Clip ${clip.id} from ${movieData.originalName}`
            });
        }

        await batch.commit();
        await getFirestore().collection('movies').doc(movieId).update({ status: 'completed' });

    } catch (error) {
        logger.error("Error processing movie", error);
        await getFirestore().collection('movies').doc(movieId).update({ status: 'error', error: error.message });
    }
}

module.exports = {
    processMovie,
    trimVideo,
    generateSubtitles
};
