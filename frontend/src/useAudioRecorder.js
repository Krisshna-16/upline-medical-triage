import { useState, useRef, useCallback } from 'react';

export function useAudioRecorder() {
    const [isRecording, setIsRecording] = useState(false);
    const mediaStreamRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);

    const startRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;

            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    audioChunksRef.current.push(e.data);
                }
            };

            mediaRecorder.start();
            setIsRecording(true);
        } catch (err) {
            console.error('Microphone access denied:', err);
            alert('Cannot access microphone. Please allow permissions.');
        }
    }, []);

    const stopRecording = useCallback(() => {
        return new Promise((resolve) => {
            if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
                resolve(null);
                return;
            }

            mediaRecorderRef.current.onstop = async () => {
                try {
                    const blob = new Blob(audioChunksRef.current, { type: mediaRecorderRef.current.mimeType });
                    const arrayBuffer = await blob.arrayBuffer();

                    // Decode to 16kHz PCM required by Whisper
                    const audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
                    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
                    const float32Data = audioBuffer.getChannelData(0);

                    if (audioContext.state !== 'closed') {
                        audioContext.close();
                    }

                    resolve(float32Data);
                } catch (err) {
                    console.error('Audio decoding error:', err);
                    resolve(null);
                }
            };

            mediaRecorderRef.current.stop();
            setIsRecording(false);

            if (mediaStreamRef.current) {
                mediaStreamRef.current.getTracks().forEach(track => track.stop());
                mediaStreamRef.current = null;
            }
        });
    }, []);

    return { isRecording, startRecording, stopRecording };
}
