import { useEffect, useRef, useState } from "react";

interface SpeechRecognitionEvent extends Event {
	results: SpeechRecognitionResultList;
	resultIndex: number;
}

interface SpeechRecognitionResultList {
	length: number;
	item(index: number): SpeechRecognitionResult;
	[index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
	length: number;
	item(index: number): SpeechRecognitionAlternative;
	[index: number]: SpeechRecognitionAlternative;
	isFinal: boolean;
}

interface SpeechRecognitionAlternative {
	transcript: string;
	confidence: number;
}

interface ISpeechRecognition extends EventTarget {
	continuous: boolean;
	interimResults: boolean;
	lang: string;
	start(): void;
	stop(): void;
	abort(): void;
	onresult: ((event: SpeechRecognitionEvent) => void) | null;
	onerror: ((event: Event) => void) | null;
	onend: (() => void) | null;
}

declare global {
	interface Window {
		SpeechRecognition: new () => ISpeechRecognition;
		webkitSpeechRecognition: new () => ISpeechRecognition;
	}
}

export function SpeechRecognition() {
	const [isListening, setIsListening] = useState(false);
	const [transcript, setTranscript] = useState("");
	const [interimTranscript, setInterimTranscript] = useState("");
	const [error, setError] = useState<string | null>(null);
	const recognitionRef = useRef<ISpeechRecognition | null>(null);
	const [isSupported, setIsSupported] = useState(true);
	const shouldContinueRef = useRef(false);

	useEffect(() => {
		// Web Speech APIのサポートチェック
		if (
			!("SpeechRecognition" in window || "webkitSpeechRecognition" in window)
		) {
			setIsSupported(false);
			setError(
				"お使いのブラウザはWeb Speech APIをサポートしていません。Chrome、Edge、Safariをお試しください。",
			);
			return;
		}

		// SpeechRecognitionの初期化
		const SpeechRecognitionAPI =
			window.SpeechRecognition || window.webkitSpeechRecognition;
		const recognition = new SpeechRecognitionAPI();

		recognition.continuous = true; // 継続的な認識
		recognition.interimResults = true; // 暫定結果を取得
		recognition.lang = "ja-JP"; // 日本語

		recognition.onresult = (event: SpeechRecognitionEvent) => {
			let interim = "";
			let final = "";

			for (let i = event.resultIndex; i < event.results.length; i++) {
				const result = event.results[i];
				const transcriptText = result[0].transcript;

				if (result.isFinal) {
					final += transcriptText;
				} else {
					interim += transcriptText;
				}
			}

			if (final) {
				setTranscript((prev) => prev + final);
			}
			setInterimTranscript(interim);
		};

		recognition.onerror = (event: Event) => {
			console.error("Speech recognition error:", event);
			// エラーが発生しても、継続フラグがtrueなら再起動を試みる
			if (shouldContinueRef.current) {
				setTimeout(() => {
					try {
						recognition.start();
					} catch (err) {
						console.error("Failed to restart:", err);
					}
				}, 100);
			}
		};

		recognition.onend = () => {
			setInterimTranscript("");
			// 継続フラグがtrueなら自動的に再開
			if (shouldContinueRef.current) {
				try {
					recognition.start();
				} catch (err) {
					console.error("Failed to restart:", err);
					setIsListening(false);
					shouldContinueRef.current = false;
				}
			} else {
				setIsListening(false);
			}
		};

		recognitionRef.current = recognition;

		return () => {
			shouldContinueRef.current = false;
			if (recognitionRef.current) {
				recognitionRef.current.abort();
			}
		};
	}, []);

	const startListening = () => {
		if (recognitionRef.current && !isListening) {
			try {
				setError(null);
				shouldContinueRef.current = true;
				recognitionRef.current.start();
				setIsListening(true);
			} catch (err) {
				console.error("Failed to start recognition:", err);
				setError("音声認識の開始に失敗しました。");
			}
		}
	};

	const stopListening = () => {
		shouldContinueRef.current = false;
		if (recognitionRef.current && isListening) {
			recognitionRef.current.stop();
			setIsListening(false);
		}
	};

	const clearTranscript = () => {
		setTranscript("");
		setInterimTranscript("");
		setError(null);
	};

	if (!isSupported) {
		return (
			<div style={{ padding: "20px", border: "1px solid #ccc" }}>
				<p style={{ color: "#c00" }}>{error}</p>
			</div>
		);
	}

	return (
		<div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
			<div style={{ marginBottom: "20px" }}>
				<h2 style={{ marginBottom: "10px" }}>リアルタイム音声認識</h2>
				<div style={{ display: "flex", gap: "10px" }}>
					<button
						type="button"
						onClick={isListening ? stopListening : startListening}
						style={{
							padding: "10px 20px",
							backgroundColor: isListening ? "#dc2626" : "#2563eb",
							color: "white",
							border: "none",
							borderRadius: "4px",
							cursor: "pointer",
							fontSize: "16px",
						}}
					>
						{isListening ? "停止" : "音声認識を開始"}
					</button>
					<button
						type="button"
						onClick={clearTranscript}
						style={{
							padding: "10px 20px",
							backgroundColor: "#6b7280",
							color: "white",
							border: "none",
							borderRadius: "4px",
							cursor: "pointer",
							fontSize: "16px",
						}}
					>
						クリア
					</button>
				</div>
			</div>

			{isListening && (
				<div style={{ marginBottom: "10px", color: "#16a34a" }}>
					<span>● 認識中...</span>
				</div>
			)}

			{error && (
				<div
					style={{
						padding: "10px",
						backgroundColor: "#fee",
						border: "1px solid #fcc",
						borderRadius: "4px",
						marginBottom: "10px",
					}}
				>
					<p style={{ color: "#c00", margin: 0 }}>{error}</p>
				</div>
			)}

			<div>
				<div
					style={{
						minHeight: "200px",
						padding: "15px",
						border: "2px solid #ddd",
						borderRadius: "4px",
						backgroundColor: "#fff",
						marginBottom: "10px",
					}}
				>
					<h3 style={{ marginTop: 0, marginBottom: "10px" }}>認識結果</h3>
					<p style={{ whiteSpace: "pre-wrap", margin: 0 }}>
						{transcript}
						{interimTranscript && (
							<span style={{ color: "#999" }}>{interimTranscript}</span>
						)}
					</p>
				</div>

				{transcript && (
					<div style={{ padding: "10px", fontSize: "14px", color: "#666" }}>
						文字数: {transcript.length}
					</div>
				)}
			</div>
		</div>
	);
}
