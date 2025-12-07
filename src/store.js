import { setupRecorder, formatTime } from "./recorder";
import { uniid } from "./utils";

export const theme = () => ({
  dark: true,
  toggleTheme() {
    document.body.setAttribute("data-theme", this.dark ? "dark" : "light");
    this.dark = !this.dark;
  },
});

export const voiceStore = () => ({
  voices: [],

  addVoice({ voiceId: id, voiceName: name, voiceDate: date }) {
    this.voices = [...this.voices, { id, name, date }];
  },
  removeVoice(voiceId) {
    let index = this.voices.findIndex((v) => v.voiceId === voiceId);
    if (index == -1) return; // voice doesn't exist(might show an error message)
    this.voices = this.voices.splice(index, 1);
  },
});

const API_KEY = "the-key";
const API_URL = "/";

export const voiceCloning = () => ({
  uniid,
  audioFile: null,
  error: null,
  status: "",
  isRecording: false,
  interval: null,
  recorder: null,
  time: "0:60",
  // cloned voice data to be saved
  clonedVoice: {
    voiceId: null,
    voiceName: null,
    voiceDate: null,
  },
  // audio state
  audio: null,
  // sets the audio file
  reset() {
    this.audioFile = null;
    this.error = null;
    this.status = "";

    if (this.isRecording) {
      this.recorder.stopRecording(); // stop without saving anything
      this.isRecording = false;
    }
    if (this.interval) {
      // clears existing intervals
      clearInterval(this.interval);
      this.interval = null;
    }
    // this.recorder = null; think if recorder is already initialize I should keep it
    this.time = "0:60";
    // cloned voice data to be saved
    this.clonedVoice = {
      voiceId: null,
      voiceName: null,
    };
    // audio state
    this.audio = null;
  },
  handleFile(event) {
    let file;
    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      // Handle drag and drop
      file = event.dataTransfer.files[0];
    } else if (event.target && event.target.files.length > 0) {
      // Handle manual browsing
      file = event.target.files[0];
    }

    if (!file || !file.type.startsWith("audio/")) {
      this.error = `Expected an audio file but got ${
        file ? file.type : "no file"
      }`;
      this.audioFile = null;
      return;
    }

    this.audioFile = file;
    setTimeout(() => this.$refs.userInput.focus(), 200); // delays it so that the input gets enabled first.
  },
  async submitForm() {
    if (!this.audioFile)
      return (this.error = "upload a voice sample before submitting.");

    this.status = "Uploading...";

    // this bit upload and and save a modal of your voice
    const formData = new FormData();
    formData.append("audio", this.audioFile, "sample");
    try {
      const uploadResponse = await fetch(API_URL, {
        method: "POST",
        headers: {
          "x-api-key": API_KEY,
        },
        body: formData,
      });

      const { voice_id } = await uploadResponse.json();
      if (!voice_id) {
        this.status = "Upload failed...";
        return;
      }
      this.status = "Upload successfull. Cloning Voice...";
      this.clonedVoice.voiceId = voice_id;

      // after cloning the voice I would show a successfull message and the user can then close the modal(which reset this state)
      // now I need to call the addVoice to the store
      // if i can do it here I will else I will just do it in the template
    } catch (err) {
      this.status = `Error: ${err.message}`;
    }
  },
  // this can be it's own state ig so that it can be reused for saved clones

  async askPermission() {
    const response = await setupRecorder();
    if (response.error) return (this.error = response.error);
    this.recorder = response;
  },
  startRecording() {
    // wil find a better ui to deal with playing audio
    if (this.audio && !this.audio.paused) {
      this.audio.paused;
      return;
    }

    if (this.recorder && !this.isRecording) {
      this.recorder.startRecording();
      let timer = 60; // start from 60 to 0 -> audio needs to be at least 60seconds for better results

      this.interval = setInterval(() => {
        if (timer == 0) {
          clearInterval(this.interval);
          this.stopRecording(); // stop the recording after 10 seconds
          this.time = "0:60";
          timer = 60;
          return;
        }
        timer -= 1;
        this.time = `${formatTime(timer)}`;
      }, 1000);
      this.isRecording = true;
    }
  },
  stopRecording() {
    if (this.recorder && this.isRecording) {
      this.recorder.stopRecording((audio, blob) => {
        // here I can run ops on the audio and the blob to create audio URL
        this.audioFile = blob; // sets the audio file for further upload
        audio.play();
        this.audio = audio;
      });
      this.isRecording = false;
      setTimeout(() => this.$refs.userInput.focus(), 200); // delays it do that the input get enabled first.
    }
  },
});

// this will be used to generate speech from the cloned voice()
async function generateSpeech(voice_id, text) {
  try {
    // this bit generates speech by getting a text
    const cloneResponse = await fetch(`url/${voice_id}`, {
      method: "POST",
      headers: {
        "xi-api-key": API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        text,
      }),
    });

    const cloneResult = await cloneResponse.json();
    if (cloneResult.audio_url) {
      this.status = "Voice Cloned Successfully.";
      const audio = new Audio(cloneResult.audio_url);
      // play audio
      audio.play();
    } else {
      this.status = "Voice cloning failed.";
    }
  } catch (err) {}
}
