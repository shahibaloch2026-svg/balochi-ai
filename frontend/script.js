const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messages = document.getElementById("messages");

const attachButton = document.getElementById("attachButton");
const fileInput = document.getElementById("fileInput");
const photoPreview = document.getElementById("photoPreview");
let selectedPhoto = null;
const micButton = document.getElementById("micButton");

let mediaRecorder = null;
let audioChunks = [];
let recordedAudio = null;



// ========================================
// SEND MESSAGE
// ========================================

sendButton.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        sendMessage();
    }
});

function sendMessage() {
    const message = messageInput.value.trim();

    // Don't send if there is no text and no photo
    if (message === "" && !selectedPhoto) {
        return;
    }

    // Create the user's message container
    const userMessage = document.createElement("div");
    userMessage.className = "message user-message";

    // If a photo is attached, show it
    if (selectedPhoto) {
        const image = document.createElement("img");

        image.src = URL.createObjectURL(selectedPhoto);
        image.alt = "Attached photo";

        image.className = "sent-photo";

        userMessage.appendChild(image);
    }

    // If text was written, show it below the photo
    if (message !== "") {
        const text = document.createElement("div");

        text.textContent = message;
        text.className = "sent-text";

        userMessage.appendChild(text);
    }

    // Add the complete message to chat
    messages.appendChild(userMessage);

    // Clear text
    messageInput.value = "";

    // Clear attached photo
    selectedPhoto = null;
    fileInput.value = "";
    photoPreview.innerHTML = "";
    photoPreview.style.display = "none";

    // Scroll to the new message
    userMessage.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}


// ========================================
// PHOTO SELECTOR
// ========================================

attachButton.addEventListener("click", () => {
    fileInput.click();
});


// ========================================
// PHOTO SELECTED
// ========================================

fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select an image.");
        fileInput.value = "";
        return;
    }

    selectedPhoto = file;

    const reader = new FileReader();

    reader.onload = () => {
        photoPreview.innerHTML = `
            <div class="photo-preview-card">
                <img src="${reader.result}" alt="Selected photo">

                <button
                    class="photo-preview-remove"
                    id="removePreviewButton"
                    type="button"
                    aria-label="Remove photo"
                >×</button>
            </div>
        `;

        photoPreview.style.display = "block";

        document
            .getElementById("removePreviewButton")
            .addEventListener("click", removeSelectedPhoto);
    };

    reader.readAsDataURL(file);
});
function removeSelectedPhoto() {
    selectedPhoto = null;
    fileInput.value = "";
    photoPreview.innerHTML = "";
    photoPreview.style.display = "none";
}
// ========================================
// VOICE RECORDING
// ========================================

micButton.addEventListener("click", async () => {

    if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.stop();
        micButton.classList.remove("recording");
        return;
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioChunks = [];

        mediaRecorder = new MediaRecorder(stream);

        mediaRecorder.addEventListener("dataavailable", (event) => {
            if (event.data.size > 0) {
                audioChunks.push(event.data);
            }
        });

        mediaRecorder.addEventListener("stop", () => {

            const audioBlob = new Blob(audioChunks, {
                type: "audio/webm"
            });

            recordedAudio = audioBlob;

            const audioURL = URL.createObjectURL(audioBlob);

            showAudioPreview(audioURL);

            stream.getTracks().forEach((track) => {
                track.stop();
            });
        });

        mediaRecorder.start();

        micButton.classList.add("recording");

    } catch (error) {
        console.error("Microphone error:", error);
        alert("Microphone permission is required.");
    }
});


// ========================================
// AUDIO PREVIEW
// ========================================

function showAudioPreview(audioURL) {

    let audioPreview = document.getElementById("audioPreview");

    if (!audioPreview) {
        audioPreview = document.createElement("div");
        audioPreview.id = "audioPreview";
        audioPreview.className = "audio-preview";

        photoPreview.parentNode.insertBefore(
            audioPreview,
            photoPreview.nextSibling
        );
    }

    audioPreview.innerHTML = `
        <div class="audio-preview-card">

            <audio controls src="${audioURL}"></audio>

            <button
                class="audio-remove"
                id="removeAudioButton"
                type="button"
                aria-label="Remove voice recording"
            >×</button>

        </div>
    `;

    audioPreview.style.display = "block";

    document
        .getElementById("removeAudioButton")
        .addEventListener("click", removeRecordedAudio);
}


// ========================================
// REMOVE AUDIO
// ========================================

function removeRecordedAudio() {

    recordedAudio = null;

    const audioPreview = document.getElementById("audioPreview");

    if (audioPreview) {
        audioPreview.innerHTML = "";
        audioPreview.style.display = "none";
    }
}
