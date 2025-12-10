/**
 * Voice Assistant Service using Web Speech API
 * Provides text-to-speech functionality for reading feedback aloud
 */

class VoiceAssistant {
    constructor() {
        this.synthesis = window.speechSynthesis;
        this.recognition = null;
        this.isSupported = 'speechSynthesis' in window;
        this.isSpeaking = false;

        // Initialize speech recognition if available
        if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';
        }
    }

    /**
     * Speak text aloud
     * @param {string} text - Text to speak
     * @param {object} options - Voice options (rate, pitch, volume)
     */
    speak(text, options = {}) {
        if (!this.isSupported) {
            console.warn('Speech synthesis not supported in this browser');
            return Promise.reject(new Error('Speech synthesis not supported'));
        }

        // Cancel any ongoing speech
        this.stop();

        return new Promise((resolve, reject) => {
            const utterance = new SpeechSynthesisUtterance(text);

            // Set voice options
            utterance.rate = options.rate || 1.0;
            utterance.pitch = options.pitch || 1.0;
            utterance.volume = options.volume || 1.0;

            // Select voice (prefer English voices)
            const voices = this.synthesis.getVoices();
            const englishVoice = voices.find(voice => voice.lang.startsWith('en'));
            if (englishVoice) {
                utterance.voice = englishVoice;
            }

            utterance.onstart = () => {
                this.isSpeaking = true;
            };

            utterance.onend = () => {
                this.isSpeaking = false;
                resolve();
            };

            utterance.onerror = (event) => {
                this.isSpeaking = false;
                reject(event.error);
            };

            this.synthesis.speak(utterance);
        });
    }

    /**
     * Stop current speech
     */
    stop() {
        if (this.synthesis.speaking) {
            this.synthesis.cancel();
            this.isSpeaking = false;
        }
    }

    /**
     * Pause current speech
     */
    pause() {
        if (this.synthesis.speaking && !this.synthesis.paused) {
            this.synthesis.pause();
        }
    }

    /**
     * Resume paused speech
     */
    resume() {
        if (this.synthesis.paused) {
            this.synthesis.resume();
        }
    }

    /**
     * Get available voices
     * @returns {Array} List of available voices
     */
    getVoices() {
        return this.synthesis.getVoices();
    }

    /**
     * Listen for voice input (if supported)
     * @param {function} onResult - Callback for recognized text
     * @param {function} onError - Callback for errors
     */
    listen(onResult, onError) {
        if (!this.recognition) {
            console.warn('Speech recognition not supported');
            if (onError) onError(new Error('Speech recognition not supported'));
            return;
        }

        this.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            if (onResult) onResult(transcript);
        };

        this.recognition.onerror = (event) => {
            if (onError) onError(event.error);
        };

        this.recognition.start();
    }

    /**
     * Stop listening
     */
    stopListening() {
        if (this.recognition) {
            this.recognition.stop();
        }
    }

    /**
     * Speak AI feedback in a structured way
     * @param {object} feedback - AI analysis feedback object
     */
    async speakFeedback(feedback) {
        const {
            overall_score,
            spelling_score,
            grammar_score,
            formatting_score,
            issues,
            suggestions
        } = feedback;

        let text = `Here is your AI feedback. `;
        text += `Your overall score is ${overall_score} out of 100. `;

        if (spelling_score < 70) {
            text += `Your spelling score is ${spelling_score}. Please review spelling errors. `;
        }

        if (grammar_score < 70) {
            text += `Your grammar score is ${grammar_score}. Consider improving sentence structure. `;
        }

        if (formatting_score < 70) {
            text += `Your formatting score is ${formatting_score}. Improve document structure. `;
        }

        if (issues && issues.length > 0) {
            text += `You have ${issues.length} issues to address. `;

            // Read first 3 issues
            const topIssues = issues.slice(0, 3);
            topIssues.forEach((issue, index) => {
                text += `Issue ${index + 1}: ${issue.message}. `;
            });
        }

        if (suggestions && suggestions.length > 0) {
            text += `Here are some suggestions: `;
            suggestions.slice(0, 2).forEach((suggestion) => {
                text += `${suggestion.suggestion}. `;
            });
        }

        text += `Keep up the good work!`;

        return this.speak(text);
    }
}

// Create singleton instance
const voiceAssistant = new VoiceAssistant();

export default voiceAssistant;
