"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mic, MicOff, AlertTriangle, CheckCircle } from "lucide-react"

interface TranscriptSegment {
    text: string
    timestamp: Date
    confidence: number
}

interface FraudIndicator {
    type: "HESITATION" | "SCRIPT_READING" | "BACKGROUND_NOISE" | "SUSPICIOUS_PAUSE"
    severity: "LOW" | "MEDIUM" | "HIGH"
    message: string
    timestamp: Date
}

interface LiveInterviewProps {
    applicantId: string
    applicantName: string
}

export function LiveInterview({ applicantId, applicantName }: LiveInterviewProps) {
    const [isRecording, setIsRecording] = useState(false)
    const [transcript, setTranscript] = useState<TranscriptSegment[]>([])
    const [fraudIndicators, setFraudIndicators] = useState<FraudIndicator[]>([])
    const [isBrowserSupported, setIsBrowserSupported] = useState(true)

    const recognitionRef = useRef<any>(null)
    const transcriptEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        // Check browser support
        if (typeof window !== "undefined") {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
            if (!SpeechRecognition) {
                setIsBrowserSupported(false)
                return
            }

            const recognition = new SpeechRecognition()
            recognition.continuous = true
            recognition.interimResults = true
            recognition.lang = "en-US"

            recognition.onresult = (event: any) => {
                const last = event.results.length - 1
                const text = event.results[last][0].transcript
                const confidence = event.results[last][0].confidence

                if (event.results[last].isFinal) {
                    const newSegment: TranscriptSegment = {
                        text,
                        timestamp: new Date(),
                        confidence: confidence || 0.9
                    }

                    setTranscript(prev => [...prev, newSegment])
                    analyzeForFraud(text, confidence)
                }
            }

            recognition.onerror = (event: any) => {
                console.error("Speech recognition error:", event.error)
                if (event.error === "no-speech") {
                    setFraudIndicators(prev => [...prev, {
                        type: "SUSPICIOUS_PAUSE",
                        severity: "MEDIUM",
                        message: "Extended silence detected",
                        timestamp: new Date()
                    }])
                }
            }

            recognitionRef.current = recognition
        }
    }, [])

    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [transcript])

    const analyzeForFraud = (text: string, confidence: number) => {
        const indicators: FraudIndicator[] = []

        // Check for hesitation patterns
        const hesitationWords = ["um", "uh", "er", "like", "you know", "basically"]
        const hesitationCount = hesitationWords.filter(word =>
            text.toLowerCase().includes(word)
        ).length

        if (hesitationCount >= 3) {
            indicators.push({
                type: "HESITATION",
                severity: "MEDIUM",
                message: `High hesitation detected (${hesitationCount} filler words)`,
                timestamp: new Date()
            })
        }

        // Check for script reading (overly perfect speech)
        if (confidence > 0.98 && text.split(" ").length > 15) {
            indicators.push({
                type: "SCRIPT_READING",
                severity: "HIGH",
                message: "Unusually high confidence - possible script reading",
                timestamp: new Date()
            })
        }

        // Check for very low confidence (background noise or proxy)
        if (confidence < 0.5) {
            indicators.push({
                type: "BACKGROUND_NOISE",
                severity: "LOW",
                message: "Low audio quality or background interference",
                timestamp: new Date()
            })
        }

        if (indicators.length > 0) {
            setFraudIndicators(prev => [...prev, ...indicators])
        }
    }

    const startRecording = () => {
        if (recognitionRef.current) {
            recognitionRef.current.start()
            setIsRecording(true)
        }
    }

    const stopRecording = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop()
            setIsRecording(false)
        }
    }

    const getFraudScore = () => {
        if (fraudIndicators.length === 0) return 0
        const severityScores = { LOW: 10, MEDIUM: 25, HIGH: 40 }
        const totalScore = fraudIndicators.reduce((sum, indicator) =>
            sum + severityScores[indicator.severity], 0
        )
        return Math.min(100, totalScore)
    }

    const fraudScore = getFraudScore()

    if (!isBrowserSupported) {
        return (
            <Card className="bg-slate-900 border-slate-800">
                <CardContent className="p-6">
                    <div className="text-center py-12">
                        <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-white mb-2">Browser Not Supported</h3>
                        <p className="text-slate-400">
                            Your browser doesn't support the Web Speech API.
                            <br />
                            Please use Chrome, Edge, or Safari for live interview intelligence.
                        </p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header with Controls */}
            <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle className="text-white">Live Interview Intelligence</CardTitle>
                            <p className="text-sm text-slate-400 mt-1">Candidate: {applicantName}</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <Badge
                                className={`${fraudScore < 30 ? "bg-green-900 text-green-300" :
                                        fraudScore < 60 ? "bg-yellow-900 text-yellow-300" :
                                            "bg-red-900 text-red-300"
                                    }`}
                            >
                                Fraud Score: {fraudScore}%
                            </Badge>
                            <Button
                                onClick={isRecording ? stopRecording : startRecording}
                                className={isRecording
                                    ? "bg-red-600 hover:bg-red-700"
                                    : "bg-gradient-to-r from-aurora-teal to-aurora-violet hover:opacity-90 text-black font-bold"
                                }
                            >
                                {isRecording ? (
                                    <>
                                        <MicOff className="w-4 h-4 mr-2" />
                                        Stop Recording
                                    </>
                                ) : (
                                    <>
                                        <Mic className="w-4 h-4 mr-2" />
                                        Start Interview
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Main Content Grid */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* Live Transcript */}
                <Card className="bg-slate-900 border-slate-800">
                    <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2">
                            Live Transcript
                            {isRecording && (
                                <span className="flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                                </span>
                            )}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-96 overflow-y-auto space-y-3 bg-slate-950 rounded-lg p-4">
                            {transcript.length === 0 ? (
                                <div className="h-full flex items-center justify-center text-slate-500">
                                    {isRecording ? "Listening..." : "Click 'Start Interview' to begin"}
                                </div>
                            ) : (
                                <>
                                    {transcript.map((segment, idx) => (
                                        <div key={idx} className="border-l-2 border-aurora-teal pl-3 py-2">
                                            <p className="text-white">{segment.text}</p>
                                            <p className="text-xs text-slate-500 mt-1">
                                                {segment.timestamp.toLocaleTimeString()} • Confidence: {(segment.confidence * 100).toFixed(0)}%
                                            </p>
                                        </div>
                                    ))}
                                    <div ref={transcriptEndRef} />
                                </>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Fraud Indicators */}
                <Card className="bg-slate-900 border-slate-800">
                    <CardHeader>
                        <CardTitle className="text-white">Fraud Indicators</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-96 overflow-y-auto space-y-2">
                            {fraudIndicators.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-500">
                                    <CheckCircle className="w-12 h-12 text-green-500 mb-2" />
                                    <p>No fraud indicators detected</p>
                                </div>
                            ) : (
                                fraudIndicators.map((indicator, idx) => (
                                    <div
                                        key={idx}
                                        className={`p-3 rounded-lg border ${indicator.severity === "HIGH" ? "bg-red-900/20 border-red-500" :
                                                indicator.severity === "MEDIUM" ? "bg-yellow-900/20 border-yellow-500" :
                                                    "bg-blue-900/20 border-blue-500"
                                            }`}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <Badge
                                                        className={
                                                            indicator.severity === "HIGH" ? "bg-red-600" :
                                                                indicator.severity === "MEDIUM" ? "bg-yellow-600" :
                                                                    "bg-blue-600"
                                                        }
                                                    >
                                                        {indicator.severity}
                                                    </Badge>
                                                    <span className="text-xs text-slate-400">
                                                        {indicator.type.replace(/_/g, " ")}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-white">{indicator.message}</p>
                                            </div>
                                            <span className="text-xs text-slate-500">
                                                {indicator.timestamp.toLocaleTimeString()}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Summary Stats */}
            <div className="grid md:grid-cols-3 gap-4">
                <Card className="bg-slate-900 border-slate-800">
                    <CardContent className="p-4">
                        <div className="text-sm text-slate-400">Total Transcript Segments</div>
                        <div className="text-2xl font-bold text-white mt-1">{transcript.length}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                    <CardContent className="p-4">
                        <div className="text-sm text-slate-400">Fraud Alerts</div>
                        <div className="text-2xl font-bold text-white mt-1">{fraudIndicators.length}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                    <CardContent className="p-4">
                        <div className="text-sm text-slate-400">Average Confidence</div>
                        <div className="text-2xl font-bold text-white mt-1">
                            {transcript.length > 0
                                ? (transcript.reduce((sum, s) => sum + s.confidence, 0) / transcript.length * 100).toFixed(0)
                                : 0
                            }%
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
