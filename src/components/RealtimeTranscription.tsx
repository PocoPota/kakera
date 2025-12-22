import {
	createClient,
	type LiveClient,
	LiveTranscriptionEvents,
} from "@deepgram/sdk";
import { useEffect, useRef, useState } from "react";
import { getDeepgramToken } from "../lib/server/deepgram";

export function RealtimeTranscription() {
	const [isRecording, setIsRecording] = useState(false);
	const [transcript, setTranscript] = useState("");
	const [interimTranscript, setInterimTranscript] = useState("");
	const [error, setError] = useState<string | null>(null);

	const mediaRecorderRef = useRef<MediaRecorder | null>(null);
	const connectionRef = useRef<LiveClient | null>(null);
	const streamRef = useRef<MediaStream | null>(null);

	const startRecording = async () => {
		try {
			setError(null);
			setTranscript("");
			setInterimTranscript("");

			// Get microphone permission
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			streamRef.current = stream;

			// Get Deepgram token from server
			const { token } = await getDeepgramToken();

			// Create Deepgram client
			const deepgram = createClient(token);

			// Create live transcription connection
			const connection = deepgram.listen.live({
				model: "nova-3",
				language: "ja",
				smart_format: true,
				interim_results: true,
			});

			connectionRef.current = connection;

			// Set up event listeners
			connection.on(LiveTranscriptionEvents.Open, () => {
				console.log("Connection opened");

				// Create MediaRecorder to capture audio
				const mediaRecorder = new MediaRecorder(stream, {
					mimeType: "audio/webm",
				});

				mediaRecorderRef.current = mediaRecorder;

				mediaRecorder.addEventListener("dataavailable", async (event) => {
					if (event.data.size > 0 && connection.getReadyState() === 1) {
						connection.send(event.data);
					}
				});

				mediaRecorder.start(250); // Send data every 250ms
			});

			connection.on(LiveTranscriptionEvents.Transcript, (data) => {
				const transcriptText = data.channel.alternatives[0]?.transcript || "";

				if (transcriptText.trim() !== "") {
					if (data.is_final) {
						setTranscript((prev) => `${prev} ${transcriptText}`);
						setInterimTranscript("");
					} else {
						setInterimTranscript(transcriptText);
					}
				}
			});

			connection.on(LiveTranscriptionEvents.Error, (error) => {
				console.error("Deepgram error:", error);
				setError("文字起こしエラーが発生しました");
			});

			connection.on(LiveTranscriptionEvents.Close, () => {
				console.log("Connection closed");
			});

			setIsRecording(true);
		} catch (err) {
			console.error("Error starting recording:", err);
			setError(
				err instanceof Error ? err.message : "録音を開始できませんでした",
			);
		}
	};

	const stopRecording = () => {
		if (
			mediaRecorderRef.current &&
			mediaRecorderRef.current.state !== "inactive"
		) {
			mediaRecorderRef.current.stop();
		}

		if (connectionRef.current) {
			connectionRef.current.finish();
			connectionRef.current = null;
		}

		if (streamRef.current) {
			for (const track of streamRef.current.getTracks()) {
				track.stop();
			}
			streamRef.current = null;
		}

		setIsRecording(false);
	};

	// Cleanup on unmount
	useEffect(() => {
		return () => {
			if (
				mediaRecorderRef.current &&
				mediaRecorderRef.current.state !== "inactive"
			) {
				mediaRecorderRef.current.stop();
			}

			if (connectionRef.current) {
				connectionRef.current.finish();
			}

			if (streamRef.current) {
				for (const track of streamRef.current.getTracks()) {
					track.stop();
				}
			}
		};
	}, []);

	return (
		<div>
			<div>
				<button
					onClick={isRecording ? stopRecording : startRecording}
					type="button"
				>
					{isRecording ? "録音停止" : "録音開始"}
				</button>
			</div>

			{error && <div>{error}</div>}

			{isRecording && <div>録音中...</div>}

			<div>
				<h2>文字起こし結果</h2>
				<div>
					{transcript}
					{interimTranscript && <span> {interimTranscript}</span>}
				</div>
			</div>
		</div>
	);
}
