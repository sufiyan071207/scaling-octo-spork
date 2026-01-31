const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { setGlobalOptions } = require("firebase-functions/v2");
const admin = require("firebase-admin");
const { processMovie } = require("./video/processor");
const { checkScheduledUploads } = require("./youtube/scheduler");

// Initialize Firebase Admin
admin.initializeApp();

setGlobalOptions({ maxInstances: 10 });

exports.onMovieUpload = onDocumentCreated("movies/{movieId}", (event) => {
    return processMovie(event.data, event);
});

exports.checkScheduledUploads = checkScheduledUploads;
